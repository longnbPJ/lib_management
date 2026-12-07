import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import axios from "axios";
import { Plus, PencilSquare, Trash } from "react-bootstrap-icons";
import {
  showSuccess,
  showError,
  showConfirm,
  showWarning,
} from "../../components/Alert";
import api from "../../api/axios";

const LibrarianCategory = () => {
  const [parents, setParents] = useState([]);
  const [children, setChildren] = useState({});
  const [expanded, setExpanded] = useState(null);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");

  const [sizeChild, setSizeChild] = useState(5);

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [currentParent, setCurrentParent] = useState({ parentName: "" });

  const [showChildModal, setShowChildModal] = useState(false);
  const [childEditId, setChildEditId] = useState(null);
  const [currentChild, setCurrentChild] = useState({
    categoryName: "",
    parentId: null,
  });

  useEffect(() => {
    loadParents(0, size, "");
  }, []);

  const loadParents = (page = 0, size = size, keyword = "") => {
    api
      .get("/category-parent/page", {
        params: { page, size, keyword },
      })
      .then((res) => {
        setParents(res.data.content);
        setPage(res.data.pageable.pageNumber);
        setSize(res.data.pageable.pageSize);
        setTotalPages(res.data.totalPages);
      })
      .catch(() => showError("Không thể tải thể loại cha"));
  };

  const loadChildren = (parentId, page = 0, sizeC = sizeChild) => {
    api
      .get(`/categories/by-parent/page/${parentId}`, {
        params: { page, size: sizeC },
      })
      .then((res) => {
        setChildren((prev) => ({
          ...prev,
          [parentId]: {
            content: res.data.content,
            page: res.data.pageable.pageNumber,
            size: res.data.pageable.pageSize,
            totalPages: res.data.totalPages,
          },
        }));
      })
      .catch(() => showError("Không thể tải thể loại con"));
  };

  const toggleExpand = (parentId) => {
    if (expanded === parentId) return setExpanded(null);
    setExpanded(parentId);
    loadChildren(parentId, 0, sizeChild);
  };

  const handleSubmitParent = () => {
    if (!currentParent.parentName.trim()) {
      showWarning("Vui lòng nhập tên thể loại cha!");
      return;
    }

    const payload = { parentName: currentParent.parentName };

    const request = editId
      ? api.put(`/category-parent/${editId}`, payload)
      : api.post("/category-parent", payload);

    request
      .then(() => {
        showSuccess(editId ? "Cập nhật thành công!" : "Thêm mới thành công!");
        setShowModal(false);
        setEditId(null);
        setCurrentParent({ parentName: "" });
        loadParents(page, size, search);
      })
      .catch(() => showError("Không thể lưu thông tin!"));
  };

  const handleDeleteParent = async (id) => {
    const ok = await showConfirm(
      "Xác nhận",
      "Bạn có chắc muốn xóa thể loại cha?"
    );
    if (!ok) return;

    api
      .delete(`/category-parent/${id}`)
      .then(() => {
        showSuccess("Xóa thành công!");
        loadParents(page, size, search);
      })
      .catch(() => showError("Không thể xóa thể loại cha!"));
  };

  const handleSubmitChild = () => {
    if (!currentChild.categoryName.trim()) {
      showWarning("Vui lòng nhập tên thể loại con!");
      return;
    }

    const payload = {
      categoryName: currentChild.categoryName,
      parentId: currentChild.parentId,
    };

    const request = childEditId
      ? api.put(`/categories/${childEditId}`, payload)
      : api.post(`/categories`, payload);

    request
      .then(() => {
        showSuccess(
          childEditId ? "Cập nhật thành công!" : "Thêm mới thành công!"
        );
        setShowChildModal(false);
        loadChildren(currentChild.parentId, 0, sizeChild);
      })
      .catch(() => showError("Không thể lưu thể loại con!"));
  };

  const handleDeleteChild = async (id, parentId) => {
    const ok = await showConfirm(
      "Xác nhận",
      "Bạn có chắc muốn xóa thể loại con?"
    );
    if (!ok) return;

    api
      .delete(`/categories/${id}`)
      .then(() => {
        showSuccess("Xóa thành công!");
        loadChildren(parentId, 0, sizeChild);
      })
      .catch(() => showError("Không thể xóa thể loại con!"));
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="container-fluid p-4" style={{ marginTop: "90px" }}>
        <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
          <div className="d-flex align-items-center gap-3">
            <h2 className="fw-bold text-primary">Quản lý thể loại</h2>
            <input
              type="number"
              min={1}
              max={50}
              className="form-control form-control-sm rounded-pill shadow-sm"
              style={{ width: "80px", textAlign: "center" }}
              value={size}
              onChange={(e) => {
                let v = Number(e.target.value);

                // Chặn tất cả trường hợp sai
                if (v < 1 || isNaN(v) || v > 9999) {
                  v = 1;
                }

                setSize(v);
                loadParents(0, v, search);
              }}
            />
          </div>
          <div className="d-flex gap-3">
            <input
              className="form-control form-control-lg shadow-sm"
              placeholder="Tìm kiếm..."
              value={search}
              style={{ width: "260px" }}
              onChange={(e) => {
                setSearch(e.target.value);
                loadParents(0, size, e.target.value);
              }}
            />

            <button
              className="btn btn-primary btn-lg px-4 shadow-sm"
              onClick={() => {
                setShowModal(true);
                setEditId(null);
                setCurrentParent({ parentName: "" });
              }}
            >
              <Plus className="me-2" size={22} /> Thêm thể loại cha
            </button>
          </div>
        </div>

        {parents.map((p) => (
          <div
            className="card mb-4 shadow-sm border-0 rounded-4"
            key={p.parentId}
          >
            <div
              className="card-body d-flex justify-content-between align-items-center rounded-4"
              style={{
                cursor: "pointer",
                padding: "20px 24px",
                background: "#f0f4ff",
                border: "1px solid #d6e2ff",
              }}
              onClick={() => toggleExpand(p.parentId)}
            >
              <h5 className="m-0 fw-bold text-dark">{p.parentName}</h5>

              <div className="btn-group gap-2">
                <button
                  className="btn btn-outline-success btn-lg p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditId(p.parentId);
                    setCurrentParent({ parentName: p.parentName });
                    setShowModal(true);
                  }}
                >
                  <PencilSquare size={18} />
                </button>

                <button
                  className="btn btn-outline-danger btn-lg p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteParent(p.parentId);
                  }}
                >
                  <Trash size={18} />
                </button>
              </div>
            </div>

            {expanded === p.parentId && (
              <div className="bg-light p-4 border-top rounded-bottom-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <h6 className="fw-bold text-secondary m-0">
                      Danh sách thể loại con
                    </h6>

                    <input
                      type="number"
                      min={1}
                      max={50}
                      className="form-control form-control-sm rounded-pill shadow-sm"
                      style={{ width: "80px", textAlign: "center" }}
                      value={sizeChild}
                      onChange={(e) => {
                        let v = Number(e.target.value);

                        // Không cho phép nhỏ hơn 1 hoặc NaN
                        if (v < 1 || isNaN(v) || v > 9999) {
                          v = 1;
                        }

                        setSizeChild(v);
                        loadChildren(p.parentId, 0, v);
                      }}
                    />
                  </div>

                  <button
                    className="btn btn-primary btn-sm px-3 shadow-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentChild({
                        categoryName: "",
                        parentId: p.parentId,
                      });
                      setChildEditId(null);
                      setShowChildModal(true);
                    }}
                  >
                    <Plus className="me-1" /> Thêm thể loại con
                  </button>
                </div>

                <table className="table table-hover table-bordered bg-white rounded-3 shadow-sm">
                  <thead className="table-primary">
                    <tr>
                      <th>Tên thể loại con</th>
                      <th style={{ width: "150px" }}>Hành động</th>
                    </tr>
                  </thead>

                  <tbody>
                    {children[p.parentId]?.content?.length > 0 ? (
                      children[p.parentId].content.map((c) => (
                        <tr key={c.categoryId}>
                          <td className="fw-semibold">{c.categoryName}</td>
                          <td className="text-end">
                            <button
                              className="btn btn-outline-success btn-sm me-2 px-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                setChildEditId(c.categoryId);
                                setCurrentChild({
                                  categoryName: c.categoryName,
                                  parentId: p.parentId,
                                });
                                setShowChildModal(true);
                              }}
                            >
                              <PencilSquare size={14} />
                            </button>

                            <button
                              className="btn btn-outline-danger btn-sm px-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteChild(c.categoryId, p.parentId);
                              }}
                            >
                              <Trash size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="text-center text-muted py-3">
                          Không có thể loại con
                        </td>
                      </tr>
                    )}

                    {children[p.parentId] && (
                      <tr>
                        <td colSpan="2">
                          <nav className="mt-3">
                            <ul className="pagination justify-content-center mb-0">
                              {/* Prev */}
                              <li
                                className={`page-item ${
                                  children[p.parentId].page === 0
                                    ? "disabled"
                                    : ""
                                }`}
                              >
                                <button
                                  className="page-link px-3"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    loadChildren(
                                      p.parentId,
                                      children[p.parentId].page - 1,
                                      sizeChild
                                    );
                                  }}
                                >
                                  «
                                </button>
                              </li>

                              {/* Page 1 */}
                              <li
                                className={`page-item ${
                                  children[p.parentId].page === 0
                                    ? "active"
                                    : ""
                                }`}
                              >
                                <button
                                  className="page-link px-3"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    loadChildren(p.parentId, 0, sizeChild);
                                  }}
                                >
                                  1
                                </button>
                              </li>

                              {/* Dots after 1 */}
                              {children[p.parentId].page > 2 && (
                                <li className="page-item disabled">
                                  <span className="page-link px-3">…</span>
                                </li>
                              )}

                              {/* Middle pages */}
                              {Array.from(
                                { length: children[p.parentId].totalPages },
                                (_, i) => i
                              )
                                .filter(
                                  (i) =>
                                    i !== 0 &&
                                    i !== children[p.parentId].totalPages - 1 &&
                                    i >= children[p.parentId].page - 1 &&
                                    i <= children[p.parentId].page + 1
                                )
                                .map((i) => (
                                  <li
                                    key={i}
                                    className={`page-item ${
                                      children[p.parentId].page === i
                                        ? "active"
                                        : ""
                                    }`}
                                  >
                                    <button
                                      className="page-link px-3"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        loadChildren(p.parentId, i, sizeChild);
                                      }}
                                    >
                                      {i + 1}
                                    </button>
                                  </li>
                                ))}

                              {/* Dots before last */}
                              {children[p.parentId].page <
                                children[p.parentId].totalPages - 3 && (
                                <li className="page-item disabled">
                                  <span className="page-link px-3">…</span>
                                </li>
                              )}

                              {/* Last page */}
                              {children[p.parentId].totalPages > 1 && (
                                <li
                                  className={`page-item ${
                                    children[p.parentId].page ===
                                    children[p.parentId].totalPages - 1
                                      ? "active"
                                      : ""
                                  }`}
                                >
                                  <button
                                    className="page-link px-3"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      loadChildren(
                                        p.parentId,
                                        children[p.parentId].totalPages - 1,
                                        sizeChild
                                      );
                                    }}
                                  >
                                    {children[p.parentId].totalPages}
                                  </button>
                                </li>
                              )}

                              {/* Next */}
                              <li
                                className={`page-item ${
                                  children[p.parentId].page + 1 >=
                                  children[p.parentId].totalPages
                                    ? "disabled"
                                    : ""
                                }`}
                              >
                                <button
                                  className="page-link px-3"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    loadChildren(
                                      p.parentId,
                                      children[p.parentId].page + 1,
                                      sizeChild
                                    );
                                  }}
                                >
                                  »
                                </button>
                              </li>
                            </ul>
                          </nav>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}

        <nav className="mt-4">
          <ul className="pagination justify-content-center">
            {/* Prev */}
            <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => loadParents(page - 1, size, search)}
              >
                « Trước
              </button>
            </li>

            {/* Always show page 1 */}
            <li className={`page-item ${page === 0 ? "active" : ""}`}>
              <button
                className="page-link"
                onClick={() => loadParents(0, size, search)}
              >
                1
              </button>
            </li>

            {/* Dots after 1 */}
            {page > 2 && (
              <li className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            )}

            {/* Middle pages: current-1, current, current+1 */}
            {Array.from({ length: totalPages }, (_, i) => i)
              .filter(
                (i) =>
                  i >= page - 1 &&
                  i <= page + 1 &&
                  i !== 0 &&
                  i !== totalPages - 1
              )
              .map((i) => (
                <li
                  className={`page-item ${page === i ? "active" : ""}`}
                  key={i}
                >
                  <button
                    className="page-link"
                    onClick={() => loadParents(i, size, search)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}

            {/* Dots before last */}
            {page < totalPages - 3 && (
              <li className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            )}

            {/* Last page */}
            {totalPages > 1 && (
              <li
                className={`page-item ${
                  page === totalPages - 1 ? "active" : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => loadParents(totalPages - 1, size, search)}
                >
                  {totalPages}
                </button>
              </li>
            )}

            {/* Next */}
            <li
              className={`page-item ${
                page + 1 >= totalPages ? "disabled" : ""
              }`}
            >
              <button
                className="page-link"
                onClick={() => loadParents(page + 1, size, search)}
              >
                Sau »
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {showModal && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editId ? "Chỉnh sửa thể loại cha" : "Thêm thể loại cha"}
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <label className="form-label fw-semibold">
                  Tên thể loại cha
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  value={currentParent.parentName}
                  onChange={(e) =>
                    setCurrentParent({
                      ...currentParent,
                      parentName: e.target.value,
                    })
                  }
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary btn-lg"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </button>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleSubmitParent}
                >
                  {editId ? "Cập nhật" : "Lưu"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showChildModal && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {childEditId ? "Chỉnh sửa thể loại con" : "Thêm thể loại con"}
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setShowChildModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <label className="form-label fw-semibold">
                  Tên thể loại con
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  value={currentChild.categoryName}
                  onChange={(e) =>
                    setCurrentChild({
                      ...currentChild,
                      categoryName: e.target.value,
                    })
                  }
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary btn-lg"
                  onClick={() => setShowChildModal(false)}
                >
                  Hủy
                </button>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleSubmitChild}
                >
                  {childEditId ? "Cập nhật" : "Lưu"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibrarianCategory;
