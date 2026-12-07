import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../api/AuthProvider";
import { useNavigate } from "react-router-dom";
import { PencilSquare, Trash, Plus } from "react-bootstrap-icons";
import { showSuccess, showError } from "../../components/Alert";
import api from "../../api/axios";

// convert yyyy-MM-ddTHH:mm → yyyy-MM-ddTHH:mm:ss
const toIsoSeconds = (v) => (v ? (v.length === 16 ? `${v}:00` : v) : null);

// convert ISO to input-local
const toLocalInput = (iso) => (iso ? iso.slice(0, 16) : "");

export default function Promotion() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({
    code: "",
    description: "",
    discountPercent: "",
    startDate: "",
    endDate: "",
    status: "",
    type: "sale",
    quantity: 1,
    usedQuantity: 0,
  });

  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [totalPages, setTotalPages] = useState(0);

  const navigate = useNavigate();
  const { account, loadingAccount } = useContext(AuthContext);

  // ROLE kiểm tra
  useEffect(() => {
    if (!loadingAccount) {
      if (!account || account.role.roleName !== "librarian") {
        showError("Bạn không có quyền truy cập!");
        navigate("/");
      }
    }
  }, [account, loadingAccount, navigate]);

  // LOAD danh sách
  const load = async (targetPage = 0) => {
    try {
      const res = await api.get(`/promotions`, {
        params: { page: targetPage, size },
      });

      const data = res.data;

      setList(data.content || []);
      setPage(data.number ?? 0);
      setTotalPages(data.totalPages ?? 0);
    } catch (err) {
      showError("Không thể tải danh sách khuyến mãi");
    }
  };

  useEffect(() => {
    load(0);
  }, []);

  // Form change
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Validate
  const validate = () => {
    const newErrors = {};

    if (!form.code.trim()) newErrors.code = "Vui lòng nhập mã";
    if (!form.discountPercent)
      newErrors.discountPercent = "Vui lòng nhập phần trăm";
    if (Number(form.discountPercent) > 30)
      newErrors.discountPercent = "Tối đa 30%";

    if (!form.startDate) newErrors.startDate = "Chọn ngày bắt đầu";
    if (!form.endDate) newErrors.endDate = "Chọn ngày kết thúc";

    if (form.startDate && form.endDate) {
      if (new Date(form.endDate) < new Date(form.startDate))
        newErrors.endDate = "Ngày kết thúc phải sau ngày bắt đầu";
    }

    if (form.quantity <= 0) newErrors.quantity = "Số lượng > 0";
    if (form.quantity > 1000000) newErrors.quantity = "Tối đa 1.000.000";

    if (form.usedQuantity > form.quantity)
      newErrors.usedQuantity = "Đã sử dụng > tổng số lượng?";
    if (editingId && form.quantity < form.usedQuantity)
      newErrors.quantity = "Số lượng mới không thể nhỏ hơn số lượng đã sử dụng";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Build payload
  const buildPayload = () => ({
    code: form.code.trim(),
    description: form.description.trim(),
    discountPercent: Number(form.discountPercent),
    startDate: toIsoSeconds(form.startDate),
    endDate: toIsoSeconds(form.endDate),
    type: form.type,
    quantity: Number(form.quantity),

    // Cho phép chọn status khi tạo và khi sửa
    status: form.status,

    // create dùng 0, edit giữ nguyên
    usedQuantity: editingId ? Number(form.usedQuantity) : 0,
  });

  const resetForm = () =>
    setForm({
      code: "",
      description: "",
      discountPercent: "",
      startDate: "",
      endDate: "",
      status: "inactive", // mặc định
      type: "sale",
      quantity: 1,
      usedQuantity: 0,
    });

  const cancelEdit = () => {
    resetForm();
    setEditingId(null);
    setErrors({});
    setShowModal(false);
  };

  // SUBMIT
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = buildPayload();

    try {
      if (editingId) {
        await api.put(`/promotions/${editingId}`, payload);
        showSuccess("Cập nhật thành công");
      } else {
        await api.post(`/promotions`, payload);
        showSuccess("Tạo thành công");
      }

      cancelEdit();
      load(0);
    } catch (err) {
      showError("Không thể lưu");
    }
  };

  // EDIT
  const startEdit = (p) => {
    if (p.status === "expired") {
      showError("Khuyến mãi đã hết hạn, không thể chỉnh sửa");
      return;
    }

    setEditingId(p.promotionId);
    setForm({
      code: p.code,
      description: p.description,
      discountPercent: p.discountPercent,
      startDate: toLocalInput(p.startDate),
      endDate: toLocalInput(p.endDate),
      status: p.status,
      type: p.type,
      quantity: p.quantity,
      usedQuantity: p.usedQuantity,
    });
    setErrors({});
    setShowModal(true);
  };

  const removeOne = async (id) => {
    if (!window.confirm("Xóa khuyến mãi này?")) return;

    try {
      await api.delete(`/promotions/${id}`);
      showSuccess("Đã xóa");
      load(page);
    } catch (err) {
      showError("Xóa thất bại");
    }
  };

  // Pagination
  const goToPage = (p) => {
    if (p >= 0 && p < totalPages) load(p);
  };

  // ================== UI ==================
  return (
    <div className="container-fluid py-4" style={{ marginTop: "60px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-primary m-0">Quản lý Khuyến Mãi</h2>

        <button
          className="btn btn-primary d-flex align-items-center"
          onClick={() => {
            resetForm();
            setEditingId(null);
            setShowModal(true);
          }}
        >
          <Plus className="me-2" /> Thêm khuyến mãi
        </button>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {/* TABLE */}
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-primary">
                <tr>
                  <th>Mã</th>
                  <th>Mô tả</th>
                  <th>Giảm (%)</th>
                  <th>Bắt đầu</th>
                  <th>Kết thúc</th>
                  <th>Trạng thái</th>
                  <th>Loại</th>
                  <th>Số lượng</th>
                  <th>Đã dùng</th>
                  <th>Hành động</th>
                </tr>
              </thead>

              <tbody>
                {list.map((p) => (
                  <tr key={p.promotionId}>
                    <td>{p.code}</td>
                    <td>{p.description}</td>
                    <td>{p.discountPercent}%</td>
                    <td>{p.startDate}</td>
                    <td>{p.endDate}</td>

                    {/* BADGE STATUS */}
                    <td>
                      <span
                        className={
                          p.status === "active"
                            ? "badge bg-success"
                            : p.status === "inactive"
                            ? "badge bg-secondary"
                            : "badge bg-danger"
                        }
                      >
                        {p.status}
                      </span>
                    </td>

                    <td>{p.type === "sale" ? "Sale" : "Borrow"}</td>
                    <td>{p.quantity}</td>
                    <td>{p.usedQuantity}</td>

                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-2">
                        {p.status !== "expired" && (
                          <button
                            className="btn btn-warning btn-sm"
                            onClick={() => startEdit(p)}
                          >
                            <PencilSquare size={16} />
                          </button>
                        )}

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => removeOne(p.promotionId)}
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {list.length === 0 && (
                  <tr>
                    <td colSpan="10" className="text-center text-muted py-3">
                      Không có dữ liệu
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <nav>
            <ul className="pagination justify-content-center my-3">
              <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => goToPage(page - 1)}
                >
                  &laquo; Trước
                </button>
              </li>

              {Array.from({ length: totalPages }, (_, idx) => (
                <li
                  key={idx}
                  className={`page-item ${page === idx ? "active" : ""}`}
                >
                  <button className="page-link" onClick={() => goToPage(idx)}>
                    {idx + 1}
                  </button>
                </li>
              ))}

              <li
                className={`page-item ${
                  page + 1 >= totalPages ? "disabled" : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => goToPage(page + 1)}
                >
                  Sau &raquo;
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingId
                    ? " Chỉnh sửa khuyến mãi"
                    : " Thêm khuyến mãi mới"}
                </h5>
                <button className="btn-close" onClick={cancelEdit}></button>
              </div>

              <div className="modal-body">
                <form onSubmit={onSubmit}>
                  <div className="row g-3">
                    {/* CODE */}
                    <div className="col-md-6">
                      <label className="form-label">Code *</label>
                      <input
                        name="code"
                        className="form-control"
                        value={form.code}
                        onChange={onChange}
                        disabled={!!editingId}
                      />
                      {errors.code && (
                        <small className="text-danger">{errors.code}</small>
                      )}
                    </div>

                    {/* DESCRIPTION */}
                    <div className="col-md-6">
                      <label className="form-label">Mô tả</label>
                      <input
                        name="description"
                        className="form-control"
                        value={form.description}
                        onChange={onChange}
                      />
                    </div>

                    {/* DISCOUNT */}
                    <div className="col-md-4">
                      <label className="form-label">Giảm % *</label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        name="discountPercent"
                        className="form-control"
                        value={form.discountPercent}
                        onChange={onChange}
                        disabled={!!editingId}
                      />
                      {errors.discountPercent && (
                        <small className="text-danger">
                          {errors.discountPercent}
                        </small>
                      )}
                    </div>

                    {/* STATUS */}
                    <div className="col-md-4">
                      <label className="form-label">Trạng thái *</label>
                      <select
                        name="status"
                        className="form-select"
                        value={form.status}
                        onChange={onChange}
                        disabled={form.status === "expired"}
                      >
                        <option value="active">active</option>
                        <option value="inactive">inactive</option>
                      </select>
                    </div>

                    {/* TYPE */}
                    <div className="col-md-4">
                      <label className="form-label">Loại *</label>
                      <select
                        name="type"
                        className="form-select"
                        value={form.type}
                        onChange={onChange}
                        disabled={!!editingId}
                      >
                        <option value="sale">Sale</option>
                        <option value="borrow">Borrow</option>
                      </select>
                    </div>

                    {/* QUANTITY */}
                    <div className="col-md-4">
                      <label className="form-label">Số lượng *</label>
                      <input
                        type="number"
                        name="quantity"
                        className="form-control"
                        value={form.quantity}
                        onChange={onChange}
                      />
                      {errors.quantity && (
                        <small className="text-danger">{errors.quantity}</small>
                      )}
                    </div>

                    {/* USED */}
                    <div className="col-md-4">
                      <label className="form-label">Đã dùng</label>
                      <input
                        type="number"
                        name="usedQuantity"
                        className="form-control"
                        value={form.usedQuantity}
                        disabled
                      />
                    </div>

                    {/* DATE START */}
                    <div className="col-md-4">
                      <label className="form-label">Bắt đầu *</label>
                      <input
                        type="datetime-local"
                        name="startDate"
                        className="form-control"
                        value={form.startDate}
                        onChange={onChange}
                        disabled={!!editingId}
                      />
                      {errors.startDate && (
                        <small className="text-danger">
                          {errors.startDate}
                        </small>
                      )}
                    </div>

                    {/* DATE END */}
                    <div className="col-md-4">
                      <label className="form-label">Kết thúc *</label>
                      <input
                        type="datetime-local"
                        name="endDate"
                        className="form-control"
                        value={form.endDate}
                        onChange={onChange}
                        disabled={!!editingId}
                      />
                      {errors.endDate && (
                        <small className="text-danger">{errors.endDate}</small>
                      )}
                    </div>
                  </div>

                  <div className="modal-footer mt-3">
                    <button type="submit" className="btn btn-primary">
                      {editingId ? "Lưu thay đổi" : "Tạo mới"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={cancelEdit}
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
