import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/axios";
import { showError } from "../../components/Alert";

function NotificationDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetail();
  }, [id]);

  const loadDetail = async () => {
    try {
      const res = await api.get(`/notifications/${id}`);
      setDetail(res.data.result);
    } catch (err) {
      console.log(err);
      showError("Không thể tải chi tiết thông báo!");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="p-4">Đang tải...</p>;

  if (!detail)
    return (
      <div className="p-4">
        <h5 className="text-danger">Không tìm thấy thông báo</h5>
      </div>
    );

  return (
    <div className="container p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold text-danger">
          <i className="bi bi-bell me-2"></i> Chi tiết thông báo
        </h3>
        <Link
          to="/admin/notifications/history"
          className="btn btn-outline-danger"
        >
          <i className="bi bi-arrow-left me-1"></i> Quay lại
        </Link>
      </div>

      {/* Thông tin chung */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h4 className="fw-bold mb-2">{detail.title}</h4>
          <p className="text-muted">{detail.createdAt.replace("T", " ").slice(0, 16)}</p>
          <p className="mt-3">{detail.content}</p>

          <p className="mt-3">
            <span className="fw-bold">Tổng người nhận: </span>
            {detail.recipients.length}
          </p>
        </div>
      </div>

      {/* Bảng người nhận */}
      <div className="card shadow-sm">
        <div className="card-header bg-danger text-white fw-bold">
          Danh sách người nhận
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: "5%" }}>#</th>
                <th style={{ width: "20%" }}>Họ tên</th>
                <th style={{ width: "10%" }}>Đã đọc</th>
                <th style={{ width: "15%" }}>Thời gian đọc</th>
              </tr>
            </thead>
            <tbody>
              {detail.recipients.map((u, index) => (
                <tr key={u.accountId}>
                  <td>{index + 1}</td>
                  <td className="fw-semibold">{u.fullName}</td>
                  <td>
                    {u.isRead ? (
                      <span className="badge bg-success">Đã đọc</span>
                    ) : (
                      <span className="badge bg-secondary">Chưa đọc</span>
                    )}
                  </td>
                  <td>
                    {u.readAt
                      ? u.readAt.replace("T", " ").slice(0, 16)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default NotificationDetailPage;
