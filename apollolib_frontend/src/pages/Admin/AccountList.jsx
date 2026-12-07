import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  Container,
  Table,
  Spinner,
  Alert,
  Button,
  Pagination,
  Form,
  Row,
  Col,
  Modal,
  Badge,
  Card,
} from "react-bootstrap";
import {
  TfiAngleDoubleUp,
  TfiAngleDoubleDown,
  TfiReload,
  TfiSearch,
} from "react-icons/tfi";

import api from "../../api/axios";
import { AuthContext } from "../../api/AuthProvider";
import { showError, showSuccess } from "../../components/Alert";

// bỏ import css ngoài
// import "../../styles/Admin.css";

/* ---------------------------------------------------------
   CUSTOM HOOKS
--------------------------------------------------------- */
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

/* ---------------------------------------------------------
   FORM VALIDATION UTILITIES
--------------------------------------------------------- */
const validateEmail = (email) => {
  if (!email.trim()) return "Vui lòng nhập email";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Email không hợp lệ";
  return null;
};

const validatePhone = (phone) => {
  if (!phone.trim()) return "Vui lòng nhập số điện thoại";
  const phoneRegex = /^(0[0-9]{9,10})$/;
  if (!phoneRegex.test(phone)) {
    return "Số điện thoại không hợp lệ (phải bắt đầu bằng 0 và có 10-11 số)";
  }
  return null;
};

/* ---------------------------------------------------------
   MODAL TẠO TÀI KHOẢN MỚI
--------------------------------------------------------- */
function CreateAccountModal({ show, onHide, onCreated, roles, rolesLoading }) {
  const [form, setForm] = useState({ email: "", phone: "", roleId: "" });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!show) {
      setForm({ email: "", phone: "", roleId: "" });
      setErrors({});
    }
  }, [show]);

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value.toString() });
    setErrors((prev) => ({ ...prev, [field]: "", general: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    const emailError = validateEmail(form.email);
    if (emailError) newErrors.email = emailError;

    const phoneError = validatePhone(form.phone);
    if (phoneError) newErrors.phone = phoneError;

    if (!form.roleId) newErrors.roleId = "Vui lòng chọn vai trò";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setErrors({});

      const payload = {
        email: form.email.trim(),
        phone: form.phone.trim(),
        roleId: Number(form.roleId) || null,
      };

      const response = await api.post("/accounts", payload);

      if (response.data?.code === 1000) {
        showSuccess(response.data.message || "Tạo tài khoản thành công!");
        onCreated();
        onHide();
      } else {
        setErrors({
          general: response.data?.message || "Không thể tạo tài khoản",
        });
      }
    } catch (err) {
      const data = err?.response?.data;
      setErrors(
        data?.result && typeof data.result === "object"
          ? data.result
          : { general: data?.message || "Có lỗi xảy ra!" }
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} backdrop="static" className="admin-modal">
      <Modal.Header closeButton>
        <Modal.Title>Tạo tài khoản mới</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {errors.general && (
          <Alert variant="danger" className="mb-3">
            {errors.general}
          </Alert>
        )}

        <Alert variant="info" className="mb-3">
          <small>
            Lưu ý: Tài khoản sẽ ở trạng thái Inactive cho đến khi người dùng xác
            thực email và đặt mật khẩu.
          </small>
        </Alert>

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>
              Email <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className="placeholder-light"
              placeholder="user@example.com"
              disabled={submitting}
              isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">
              {errors.email}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              Số điện thoại <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className="placeholder-light"
              placeholder="0123456789"
              disabled={submitting}
              isInvalid={!!errors.phone}
            />
            <Form.Control.Feedback type="invalid">
              {errors.phone}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              Định dạng: 0XXXXXXXXX (10-11 số)
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              Vai trò <span className="text-danger">*</span>
            </Form.Label>
            {rolesLoading ? (
              <div className="text-center py-2">
                <Spinner size="sm" /> Đang tải vai trò...
              </div>
            ) : (
              <Form.Select
                value={form.roleId}
                onChange={(e) => handleChange("roleId", e.target.value)}
                disabled={submitting || roles.length === 0}
                isInvalid={!!errors.roleId}
              >
                <option value="">-- Chọn vai trò --</option>
                {Array.isArray(roles) &&
                  roles
                    .filter((role) => role.roleName !== "admin") // hoặc role.roleId !== 1 tùy DB bạn
                    .map((role) => (
                      <option key={role.roleId} value={role.roleId}>
                        {role.roleName}
                      </option>
                    ))}
              </Form.Select>
            )}
            <Form.Control.Feedback type="invalid">
              {errors.roleId}
            </Form.Control.Feedback>
          </Form.Group>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={submitting}>
          Hủy
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={submitting || rolesLoading}
        >
          {submitting ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                className="me-2"
              />
              Đang tạo...
            </>
          ) : (
            "Tạo tài khoản"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

/* ---------------------------------------------------------
   MODAL CẬP NHẬT
--------------------------------------------------------- */
function UpdateAccountModal({
  show,
  onHide,
  account,
  onUpdated,
  roles,
  rolesLoading,
}) {
  const [form, setForm] = useState({ roleId: "", status: "active" });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (show && account) {
      setForm({
        roleId: account.role?.roleId || "",
        status: account.status || "active",
      });
      setErrors({});
    }
  }, [show, account]);

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
    setErrors((prev) => ({ ...prev, [field]: "", general: "" }));
  };

  const handleSubmit = async () => {
    if (!form.roleId) {
      setErrors({ roleId: "Vui lòng chọn vai trò" });
      return;
    }

    const hasChanges =
      form.roleId !== account.role?.roleId || form.status !== account.status;

    if (!hasChanges) {
      showError("Không có thay đổi nào để cập nhật");
      return;
    }

    setShowConfirm(true);
  };

  const confirmUpdate = async () => {
    try {
      setSubmitting(true);
      setErrors({});
      setShowConfirm(false);

      const payload = {
        accountId: account.accountId,
        email: account.email,
        phone: account.phone,
        roleId: parseInt(form.roleId),
        status: form.status,
      };

      const response = await api.put("/accounts", payload);

      if (response.data?.code === 1000) {
        showSuccess(response.data.message || "Cập nhật thành công!");
        onUpdated();
        onHide();
      } else {
        setErrors({
          general: response.data?.message || "Cập nhật thất bại",
        });
      }
    } catch (err) {
      const data = err?.response?.data;
      setErrors(
        data?.result && typeof data.result === "object"
          ? data.result
          : { general: data?.message || "Có lỗi xảy ra!" }
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!account) return null;

  return (
    <>
      <Modal show={show} onHide={onHide} backdrop="static" className="admin-modal">
        <Modal.Header closeButton>
          <Modal.Title>Cập nhật tài khoản</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {errors.general && (
            <Alert variant="danger" className="mb-3">
              {errors.general}
            </Alert>
          )}

          <div
            className="mb-3 p-3"
            style={{ backgroundColor: "#f8f9fa", borderRadius: "8px" }}
          >
            <div className="mb-2">
              <strong>ID:</strong> {account.accountId}
            </div>
            <div className="mb-2">
              <strong>Username:</strong>{" "}
              {account.userName || <em className="text-muted">(Chưa đặt)</em>}
            </div>
            <div className="mb-2">
              <strong>Email:</strong> {account.email}
            </div>
            <div className="mb-2">
              <strong>Họ tên:</strong>{" "}
              {account.fullName || <em className="text-muted">(Chưa có)</em>}
            </div>
            <div>
              <strong>Số điện thoại:</strong> {account.phone}
            </div>
          </div>

          <Form>
            <Form.Group className="mb-3">
              <Form.Label>
                Vai trò <span className="text-danger">*</span>
              </Form.Label>
              {rolesLoading ? (
                <div className="text-center py-2">
                  <Spinner size="sm" /> Đang tải vai trò...
                </div>
              ) : (
                <Form.Select
                  value={form.roleId}
                  onChange={(e) => handleChange("roleId", e.target.value)}
                  disabled={submitting || roles.length === 0}
                  isInvalid={!!errors.roleId}
                >
                  <option value="">-- Chọn vai trò --</option>
                  {Array.isArray(roles) &&
                    roles
                      .filter((role) => role.roleName !== "admin") // hoặc role.roleId !== 1 tùy DB bạn
                      .map((role) => (
                        <option key={role.roleId} value={role.roleId}>
                          {role.roleName}
                        </option>
                      ))}

                </Form.Select>
              )}
              <Form.Control.Feedback type="invalid">
                {errors.roleId}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Trạng thái <span className="text-danger">*</span>
              </Form.Label>
              <Form.Select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                disabled={submitting}
                isInvalid={!!errors.status}
              >
                <option value="active">Hoạt động</option>
                <option value="inactive">Ngưng</option>
                <option value="banned">Bị cấm</option>
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.status}
              </Form.Control.Feedback>
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={submitting}>
            Hủy
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={submitting || rolesLoading}
          >
            {submitting ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  className="me-2"
                />
                Đang cập nhật...
              </>
            ) : (
              "Cập nhật"
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        centered
        className="admin-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận cập nhật</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Bạn có chắc chắn muốn cập nhật tài khoản này?</p>
          <div className="text-muted small">
            <div>
              Email: <strong>{account.email}</strong>
            </div>
            <div>
              Vai trò mới:{" "}
              <strong>
                {roles.find((r) => r.roleId == form.roleId)?.roleName}
              </strong>
            </div>
            <div>
              Trạng thái mới:{" "}
              <strong>
                {form.status === "active"
                  ? "Hoạt động"
                  : form.status === "inactive"
                    ? "Ngưng"
                    : "Bị cấm"}
              </strong>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirm(false)}>
            Hủy
          </Button>
          <Button variant="primary" onClick={confirmUpdate}>
            Xác nhận
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

/* ---------------------------------------------------------
   COMPONENT CHÍNH
--------------------------------------------------------- */
function AccountList() {
  const { account } = useContext(AuthContext);

  const [accounts, setAccounts] = useState([]);
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [sortColumns, setSortColumns] = useState([
    { column: "accountId", direction: "asc" },
  ]);
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [keyword, setKeyword] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [sizeInput, setSizeInput] = useState(String(size));

  const [showCreate, setShowCreate] = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const applySize = useCallback(() => {
    const parsed = parseInt(sizeInput, 10);
    const safeNum = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    const capped = totalElements ? Math.min(safeNum, totalElements) : safeNum;

    setSize(capped);
    setSizeInput(String(capped));
    setPage(0);
  }, [sizeInput, totalElements]);

  const debouncedKeyword = useDebounce(keywordInput, 500);

  const fetchRoles = async () => {
    try {
      setRolesLoading(true);
      const res = await api.get("/accounts/roles");
      if (res.data?.code === 1000) setRoles(res.data.result || []);
    } catch (err) {
      showError("Không thể tải danh sách vai trò");
      setRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    if (startDate && endDate && startDate > endDate) {
      setDateError("Ngày bắt đầu không được lớn hơn ngày kết thúc");
    } else setDateError("");
  }, [startDate, endDate]);

  useEffect(() => {
    setKeyword(debouncedKeyword);
    setPage(0);
  }, [debouncedKeyword]);

  const fetchAccounts = useCallback(async () => {
    if (dateError) return;

    try {
      setLoading(true);
      setErrorMsg("");

      const sortParam = JSON.stringify(
        sortColumns.map((s) => ({ field: s.column, dir: s.direction }))
      );

      const res = await api.get("/accounts", {
        params: {
          page,
          size,
          sort: sortParam,
          status: statusFilter || undefined,
          roleId: roleFilter || undefined,
          keyword: keyword || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });

      if (res.data?.code === 1000) {
        setAccounts(res.data.result.content);
        setTotalPages(res.data.result.totalPages);
        setTotalElements(res.data.result.totalElements);
      } else {
        setErrorMsg(res.data?.message || "Không thể tải danh sách tài khoản.");
      }
    } catch (err) {
      const message =
        err?.response?.data?.message || "Lỗi khi tải danh sách.";
      setErrorMsg(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    size,
    sortColumns,
    statusFilter,
    roleFilter,
    keyword,
    startDate,
    endDate,
    dateError,
  ]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleSort = (column) => {
    setPage(0);
    setSortColumns((prev) => {
      const existing = prev.find((s) => s.column === column);
      if (existing) {
        return prev.map((s) =>
          s.column === column
            ? { ...s, direction: s.direction === "asc" ? "desc" : "asc" }
            : s
        );
      }
      return [...prev, { column, direction: "asc" }];
    });
  };

  const renderSortIcon = (column) => {
    const index = sortColumns.findIndex((s) => s.column === column);
    if (index === -1) return null;
    const direction = sortColumns[index].direction;
    return (
      <>
        {direction === "asc" ? (
          <TfiAngleDoubleUp className="ms-1" size={12} />
        ) : (
          <TfiAngleDoubleDown className="ms-1" size={12} />
        )}
        <sup className="ms-1" style={{ fontSize: 10 }}>
          {index + 1}
        </sup>
      </>
    );
  };

  const handleUpdate = (acc) => {
    if (account?.accountId === acc.accountId) {
      showError("Bạn không thể chỉnh sửa chính mình");
      return;
    }
    setSelectedAccount(acc);
    setShowUpdate(true);
  };

  const handleReset = () => {
    setStatusFilter("");
    setRoleFilter("");
    setKeyword("");
    setKeywordInput("");
    setStartDate("");
    setEndDate("");
    setDateError("");
    setSortColumns([{ column: "accountId", direction: "asc" }]);
    setSize(10);
    setSizeInput("10");
    setPage(0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return <Badge bg="success">Hoạt động</Badge>;
      case "inactive":
        return (
          <Badge bg="warning" text="dark">
            Ngưng
          </Badge>
        );
      case "banned":
        return <Badge bg="danger">Bị cấm</Badge>;
      default:
        return <Badge bg="secondary">Không xác định</Badge>;
    }
  };

  return (
    <div className="admin-layout">
      <style>{`
        .admin-layout {
          min-height: 100vh;
          background: #f5f6fa;
        }
        .admin-content {
          padding: 0 8px;
        }
        .admin-header-card,
        .admin-table-card,
        .admin-filter-card {
          border: 0;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
        }
        .admin-table-card { overflow: hidden; }
        .admin-table-card .card-body { padding: 0; }

        .admin-table thead {
          background: #CFE2FF;
        }
        .admin-table thead th {
          background: #CFE2FF;
          font-weight: 600;
          color: #343a40;
          vertical-align: middle;
        }
        .admin-table tbody tr:hover {
          background: #f6f6f6;
        }
        .admin-table td, .admin-table th {
          padding: 12px 10px;
        }

        .admin-pagination-footer {
          background: #fff;
          border-top: 1px solid #eee;
          padding: 10px 14px;
        }

        .admin-modal .modal-content {
          border-radius: 12px;
          border: 0;
          box-shadow: 0 8px 30px rgba(0,0,0,0.12);
        }

        .placeholder-light::placeholder {
          color: #b8b8b8;
          opacity: 1;
        }
      `}</style>

      <div className="admin-content">
        <Container className="mt-4">
          <Card className="mb-4 admin-header-card">
            <Card.Body className="d-flex justify-content-between align-items-center">
              <div>
                <h3 className="mb-1">Quản lý tài khoản</h3>
                <p className="text-muted mb-0">
                  Quản lý người dùng, vai trò và trạng thái tài khoản
                </p>
              </div>

              <Button variant="primary" size="lg" onClick={() => setShowCreate(true)}>
                + Tạo tài khoản mới
              </Button>
            </Card.Body>
          </Card>

          <Card className="mb-3 admin-filter-card">
            <Card.Body>
              <Row className="g-2">
                <Col md={6} className="mx-auto">
                  <div style={{ position: "relative" }}>
                    <Form.Control
                      type="text"
                      className="placeholder-light"
                      placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      style={{
                        borderRadius: "1rem",
                        paddingRight: "2.5rem",
                        width: "100%",
                      }}
                    />
                    <TfiSearch
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        pointerEvents: "none",
                        color: "#6c757d",
                      }}
                    />
                  </div>

                  {keywordInput !== debouncedKeyword && (
                    <Form.Text className="text-muted">
                      <Spinner size="sm" className="me-1" />
                      Đang tìm kiếm...
                    </Form.Text>
                  )}
                </Col>
              </Row>

              <Row className="mt-3 g-2 align-items-end">
                <Col md={2}>
                  <Form.Label>Số dòng / trang</Form.Label>
                  <Form.Control
                    type="text"
                    inputMode="numeric"
                    value={sizeInput}
                    onChange={(e) => {
                      let raw = e.target.value;

                      // chỉ cho nhập số
                      raw = raw.replace(/\D/g, "");

                      // nếu gõ đúng "0" thì coi như rỗng
                      if (raw === "0") {
                        setSizeInput("");
                        return;
                      }

                      // bỏ 0 đầu: 0005 -> 5
                      raw = raw.replace(/^0+(?=\d)/, "");

                      setSizeInput(raw);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applySize(); // Enter là áp dụng luôn
                        e.currentTarget.blur(); // cho “cảm giác đã áp dụng”
                      }
                    }}
                    onBlur={() => {
                      // rời khỏi ô cũng áp dụng nếu có giá trị
                      if (sizeInput) applySize();
                      else {
                        // nếu rỗng thì reset về size hiện tại cho đẹp
                        setSizeInput(String(size));
                      }
                    }}
                    placeholder={`${size}`}
                  />
                </Col>

                <Col md={2}>
                  <Form.Label>Từ ngày</Form.Label>
                  <Form.Control
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setPage(0);
                    }}
                    isInvalid={!!dateError}
                  />
                </Col>

                <Col md={2}>
                  <Form.Label>Đến ngày</Form.Label>
                  <Form.Control
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setPage(0);
                    }}
                    isInvalid={!!dateError}
                  />
                  {dateError && (
                    <Form.Control.Feedback type="invalid" style={{ display: "block" }}>
                      {dateError}
                    </Form.Control.Feedback>
                  )}
                </Col>

                <Col md={3}>
                  <Form.Label>Vai trò</Form.Label>
                  <Form.Select
                    value={roleFilter}
                    onChange={(e) => {
                      setRoleFilter(e.target.value);
                      setPage(0);
                    }}
                    disabled={rolesLoading}
                  >
                    <option value="">Tất cả vai trò</option>
                    {Array.isArray(roles) &&
                      roles.map((role) => (
                        <option key={role.roleId} value={role.roleId}>
                          {role.roleName}
                        </option>
                      ))}
                  </Form.Select>
                </Col>

                <Col md={3}>
                  <Form.Label>Trạng thái</Form.Label>
                  <Form.Select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(0);
                    }}
                  >
                    <option value="">Tất cả trạng thái</option>
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Ngưng</option>
                    <option value="banned">Bị cấm</option>
                  </Form.Select>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="admin-table-card">
            <Card.Body>
              {loading ? (
                <div className="text-center my-4">
                  <Spinner animation="border" /> <span>Đang tải...</span>
                </div>
              ) : errorMsg ? (
                <Alert variant="danger">{errorMsg}</Alert>
              ) : (
                <>
                  <Table hover responsive className="mb-0 admin-table">
                    <thead>
                      <tr>
                        <th
                          onClick={() => handleSort("accountId")}
                          style={{ cursor: "pointer", width: 80 }}
                          className="text-center"
                        >
                          ID {renderSortIcon("accountId")}
                        </th>
                        <th
                          onClick={() => handleSort("userName")}
                          style={{ cursor: "pointer" }}
                          className="text-center"
                        >
                          Tên đăng nhập {renderSortIcon("userName")}
                        </th>
                        <th
                          onClick={() => handleSort("fullName")}
                          style={{ cursor: "pointer" }}
                          className="text-center"
                        >
                          Họ tên {renderSortIcon("fullName")}
                        </th>
                        <th
                          onClick={() => handleSort("email")}
                          style={{ cursor: "pointer" }}
                          className="text-center"
                        >
                          Email {renderSortIcon("email")}
                        </th>
                        <th className="text-center">Điện thoại</th>
                        <th className="text-center">Địa chỉ</th>
                        <th className="text-center">Vai trò</th>
                        <th className="text-center">Trạng thái</th>
                        <th
                          onClick={() => handleSort("createdAt")}
                          style={{ cursor: "pointer" }}
                          className="text-center"
                        >
                          Ngày tạo {renderSortIcon("createdAt")}
                        </th>
                        <th className="text-center">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accounts.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="text-center py-4 text-muted">
                            Không tìm thấy tài khoản nào
                          </td>
                        </tr>
                      ) : (
                        accounts.map((acc) => (
                          <tr key={acc.accountId}>
                            <td className="text-center">{acc.accountId}</td>
                            <td>
                              {acc.userName || (
                                <em className="text-muted">(Chưa đặt)</em>
                              )}
                            </td>
                            <td>
                              {acc.fullName || (
                                <em className="text-muted">(Chưa có)</em>
                              )}
                            </td>
                            <td>{acc.email}</td>
                            <td>{acc.phone}</td>
                            <td>
                              {acc.address || (
                                <em className="text-muted">(Chưa có)</em>
                              )}
                            </td>
                            <td className="text-center">
                              <Badge bg="primary">{acc.role?.roleName}</Badge>
                            </td>
                            <td className="text-center">
                              {getStatusBadge(acc.status)}
                            </td>
                            <td className="text-center">
                              {new Date(acc.createdAt).toLocaleString("vi-VN", {
                                hour12: false,
                              })}
                            </td>
                            <td className="text-center">
                              {account?.accountId !== acc.accountId && (
                                <Button
                                  size="sm"
                                  variant="outline-primary"
                                  onClick={() => handleUpdate(acc)}
                                >
                                  Sửa
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </>
              )}
            </Card.Body>

            {!loading && !errorMsg && totalPages > 0 && (
              <Card.Footer className="admin-pagination-footer">
                <div className="d-flex justify-content-between align-items-center">

                  {/* BÊN TRÁI: text hiển thị */}
                  <small className="text-muted">
                    Hiển thị {page * size + 1} -{" "}
                    {Math.min((page + 1) * size, totalElements)} trong tổng số{" "}
                    {totalElements} bản ghi
                  </small>

                  {/* Ở GIỮA: pagination */}
                  <Pagination className="mb-0">
                    <Pagination.First
                      disabled={page === 0}
                      onClick={() => setPage(0)}
                    />
                    <Pagination.Prev
                      disabled={page === 0}
                      onClick={() => setPage((p) => Math.max(p - 1, 0))}
                    />

                    {(() => {
                      const pages = [];
                      const max = 5;
                      let start = Math.max(0, page - Math.floor(max / 2));
                      let end = start + max - 1;

                      if (end >= totalPages - 1) {
                        end = totalPages - 1;
                        start = Math.max(0, end - max + 1);
                      }

                      for (let i = start; i <= end; i++) {
                        pages.push(
                          <Pagination.Item
                            key={i}
                            active={i === page}
                            onClick={() => setPage(i)}
                          >
                            {i + 1}
                          </Pagination.Item>
                        );
                      }
                      return pages;
                    })()}

                    <Pagination.Next
                      disabled={page === totalPages - 1 || totalPages === 0}
                      onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
                    />
                    <Pagination.Last
                      disabled={page === totalPages - 1 || totalPages === 0}
                      onClick={() => setPage(totalPages - 1)}
                    />
                  </Pagination>

                  {/* BÊN PHẢI: nút làm mới */}
                  <Button variant="outline-secondary" size="sm" onClick={handleReset}>
                    <TfiReload className="me-1" /> Làm mới
                  </Button>

                </div>
              </Card.Footer>
            )}
          </Card>

          <CreateAccountModal
            show={showCreate}
            onHide={() => setShowCreate(false)}
            onCreated={fetchAccounts}
            roles={roles}
            rolesLoading={rolesLoading}
          />

          <UpdateAccountModal
            show={showUpdate}
            onHide={() => setShowUpdate(false)}
            account={selectedAccount}
            onUpdated={fetchAccounts}
            roles={roles}
            rolesLoading={rolesLoading}
          />
        </Container>
      </div>
    </div>
  );
}

export default AccountList;