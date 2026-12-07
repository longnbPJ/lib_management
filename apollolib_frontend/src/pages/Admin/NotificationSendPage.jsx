import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import { showSuccess, showError } from "../../components/Alert";
import "../../styles/NotificationSendPage.css";
import "../../styles/Admin.css";

function NotificationSendPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetGroup, setTargetGroup] = useState("all");
  const [allUsers, setAllUsers] = useState([]);
  const [customIds, setCustomIds] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get("/accounts", {
        params: { page: 0, size: 9999 },
      });

      setAllUsers(res.data.result?.content || []);
      setCurrentPage(1); // reset về trang 1
    } catch (err) {
      showError("Không thể tải danh sách người dùng");
    }
  };

  // Tính tổng số trang
  const totalPages = Math.ceil(allUsers.length / pageSize);

  // Tách người dùng theo trang
  const paginatedUsers = allUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleCustomId = (id) => {
    setCustomIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const handleSend = async () => {
    if (!title.trim()) return showError("Tiêu đề không được để trống");
    if (!message.trim()) return showError("Nội dung không được để trống");

    if (targetGroup === "custom" && customIds.length === 0) {
      return showError("Hãy chọn ít nhất 1 người nhận");
    }

    const payload = {
      title,
      content: message,
      targetGroup,
      customAccountIds: targetGroup === "custom" ? customIds : [],
    };

    setLoading(true);
    try {
      await api.post("/notifications/send", payload);
      showSuccess("Gửi thông báo thành công!");
      setTitle("");
      setMessage("");
      setCustomIds([]);
    } catch (err) {
      showError("Lỗi khi gửi thông báo");
    } finally {
      setLoading(false);
    }
  };

  const roleClass = (role) => {
    if (!role) return "";
    switch (role.toLowerCase()) {
      case "admin":
        return "role-admin";
      case "librarian":
        return "role-librarian";
      case "reader":
        return "role-reader";
      default:
        return "";
    }
  };

  return (
    <div className="admin-layout">
      <div className="admin-content">
        <div className="fade-in-page notify-wrapper">

          {loading && (
            <div className="loading-overlay">
              <div className="spinner-border text-light"></div>
              <p>Đang gửi...</p>
            </div>
          )}

          <h2 className="page-title">Gửi thông báo</h2>

          <div className="telegram-box">

            {/* Target group */}
            <div className="mb-3">
              <label className="fw-semibold">Gửi tới</label>
              <select
                className="form-select mt-1 smooth-input"
                value={targetGroup}
                onChange={(e) => setTargetGroup(e.target.value)}
              >
                <option value="all">Tất cả</option>
                <option value="reader">Chỉ reader</option>
                <option value="librarian">Chỉ librarian</option>
                <option value="custom">Chọn thủ công</option>
              </select>
            </div>

            {/* Custom user list */}
            {targetGroup === "custom" && (
              <div className="user-select-box custom-scroll">
                <h6 className="text-danger mb-2">Chọn người nhận</h6>

                {paginatedUsers.map((u) => (
                  <div
                    key={u.accountId}
                    className={`telegram-item selectable-item ${roleClass(
                      u.role?.roleName
                    )} ${
                      customIds.includes(u.accountId) ? "selected" : ""
                    }`}
                    onClick={() => toggleCustomId(u.accountId)}
                  >
                    <input
                      className="form-check-input check-animated"
                      type="checkbox"
                      checked={customIds.includes(u.accountId)}
                      onChange={() => toggleCustomId(u.accountId)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <label className="ms-2">
                      {u.fullName} ({u.userName}) — {u.role?.roleName}
                    </label>
                  </div>
                ))}

                {/* Pagination controls */}
                {totalPages > 1 && (
                  <div className="pagination-controls mt-3 d-flex justify-content-between">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      ← Trước
                    </button>

                    <span>Trang {currentPage} / {totalPages}</span>

                    <button
                      className="btn btn-sm btn-outline-secondary"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      Sau →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Title */}
            <div className="mb-3">
              <label className="fw-semibold">Tiêu đề</label>
              <input
                type="text"
                className="form-control mt-1 smooth-input"
                placeholder="Nhập tiêu đề..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Content */}
            <div className="mb-3">
              <label className="fw-semibold">Nội dung</label>
              <textarea
                className="form-control mt-1 smooth-input"
                rows={4}
                placeholder="Nhập nội dung..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <button
              className="btn btn-danger px-4 send-btn"
              onClick={handleSend}
              disabled={loading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm"></span>
              ) : (
                "Gửi thông báo"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotificationSendPage;
  