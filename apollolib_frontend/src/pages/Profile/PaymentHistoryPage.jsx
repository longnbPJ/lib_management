import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../api/AuthProvider";
import HeaderHome from "../../components/HederHome";
import Footer from "../../components/Footer";
import "bootstrap/dist/css/bootstrap.min.css";
import SidebarHome from "../../components/SidebarHome";
import { Navigate } from "react-router-dom";
import api from "../../api/axios";

// Hàm bỏ dấu tiếng Việt
function removeVietnameseTones(str = "") {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function PaymentHistoryPage() {
  const { account, logout } = useContext(AuthContext);

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Bộ lọc theo khoảng thời gian
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateError, setDateError] = useState("");

  // Toggle xem chi tiết
  const [showDetails, setShowDetails] = useState({});

  // ============================
  // PHÂN TRANG
  // ============================
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // reset trang khi filter/search đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchKeyword, filterStatus, startDate, endDate]);

  // load lịch sử thanh toán
  useEffect(() => {
    if (!account) return;

    const token = localStorage.getItem("token");
    setLoading(true);

    api
      .get("/payments/my", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.result;
        setPayments(data || []);
      })
      .catch((err) => {
        console.error("Lỗi load lịch sử thanh toán:", err);
        setPayments([]);
      })
      .finally(() => setLoading(false));
  }, [account]);

  // nếu chưa đăng nhập -> redirect
  if (!account) {
    return <Navigate to="/login" replace />;
  }

  // ============================
  // SEARCH — chỉ tìm theo mã đơn (orderId)
  // ============================
  const normalizedKeyword = removeVietnameseTones(
    searchKeyword.trim().toLowerCase()
  );

  const matchesKeyword = (p) => {
    if (!normalizedKeyword) return true;

    const keyword = normalizedKeyword.startsWith("#")
      ? normalizedKeyword.substring(1)
      : normalizedKeyword;

    return String(p.orderId || "").includes(keyword);
  };

  // ============================
  // FILTER STATUS
  // ============================
  const matchesStatus = (p) => {
    if (!filterStatus) return true;
    return p.status === filterStatus;
  };

  // ============================
  // FILTER DATE RANGE (createdAt)
  // ============================
  const matchesDateRange = (p) => {
    // chưa chọn ngày -> cho qua hết
    if (!startDate && !endDate) return true;

    if (!p.createdAt) return false;
    const created = p.createdAt.slice(0, 10);

    if (startDate && created < startDate) return false;
    if (endDate && created > endDate) return false;

    return true;
  };

  // ============================
  // ÁP DỤNG FILTER + SORT
  // ============================
  let filteredPayments = payments.filter(
    (p) => matchesKeyword(p) && matchesStatus(p) && matchesDateRange(p)
  );

  if (dateError) filteredPayments = [];

  const sortedPayments = [...filteredPayments].sort(
    (a, b) => (b.paymentId || 0) - (a.paymentId || 0)
  );

  // ============================
  // PAGINATION
  // ============================
  const totalPages = Math.ceil(sortedPayments.length / pageSize);
  const paginatedPayments = sortedPayments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleDetails = (paymentId) => {
    setShowDetails((prev) => ({
      ...prev,
      [paymentId]: !prev[paymentId],
    }));
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "#f8f9fa",
      }}
    >
      <HeaderHome />
      <SidebarHome logout={logout} />

      <div
        className="container py-4"
        style={{
          paddingTop: "20px",
          marginTop: "70px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h3 className="mb-4">Lịch sử thanh toán</h3>

        {/* BỘ LỌC */}
        <div className="p-3 bg-white rounded-4 shadow-sm mb-4">
          <div className="d-flex flex-wrap gap-3 align-items-end">
            {/* Search */}
            <div className="flex-grow-1">
              <label className="form-label fw-semibold">Tìm kiếm</label>
              <input
                type="text"
                className="form-control shadow-sm"
                placeholder="Tìm theo mã đơn (#123)"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                style={{ borderRadius: "12px" }}
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="form-label fw-semibold">Từ ngày</label>
              <input
                type="date"
                className="form-control shadow-sm"
                value={startDate}
                onChange={(e) => {
                  const v = e.target.value;
                  setStartDate(v);

                  if (endDate && v > endDate) {
                    setDateError(
                      "Ngày bắt đầu không được lớn hơn ngày kết thúc."
                    );
                  } else {
                    setDateError("");
                  }
                }}
                style={{ borderRadius: "12px", width: "180px" }}
              />
            </div>

            {/* End Date */}
            <div>
              <label className="form-label fw-semibold">Đến ngày</label>
              <input
                type="date"
                className="form-control shadow-sm"
                value={endDate}
                onChange={(e) => {
                  const v = e.target.value;
                  setEndDate(v);

                  if (startDate && v < startDate) {
                    setDateError(
                      "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu."
                    );
                  } else {
                    setDateError("");
                  }
                }}
                style={{ borderRadius: "12px", width: "180px" }}
              />
            </div>

            {/* Status */}
            <div>
              <label className="form-label fw-semibold">Trạng thái</label>
              <select
                className="form-select shadow-sm"
                style={{ width: "180px", borderRadius: "12px" }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">Tất cả</option>
                <option value="success">Thành công</option>
                <option value="pending">Đang xử lý</option>
                <option value="failed">Thất bại</option>
                <option value="cancelled">Bị hủy</option>
              </select>
            </div>
          </div>

          {dateError && (
            <div className="alert alert-danger mt-3 py-2 px-3">{dateError}</div>
          )}
        </div>

        {loading && (
          <div className="text-center my-3">
            <div className="spinner-border text-primary" />
          </div>
        )}

        {!loading && paginatedPayments.length === 0 && (
          <div className="alert alert-info">
            Không tìm thấy giao dịch phù hợp.
          </div>
        )}

        {/* DANH SÁCH GIAO DỊCH */}
        {!loading &&
          paginatedPayments.map((p) => (
            <div key={p.paymentId} className="card mb-4 shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    Giao dịch #{p.paymentId}
                    <span
                      className={`badge ms-2 ${p.status === "success"
                          ? "bg-success"
                          : p.status === "pending"
                            ? "bg-warning text-dark"
                            : p.status === "refunded"
                              ? "bg-info"
                              : p.status === "failed"
                                ? "bg-danger"
                                : p.status === "cancelled"
                                  ? "bg-dark text-white"
                                  : "bg-secondary"
                        }`}
                    >
                      {p.status}
                    </span>
                  </h5>

                  <div className="text-end">
                    <p className="mb-1">
                      <strong>Số tiền:</strong>{" "}
                      {Number(p.amount || 0).toLocaleString("vi-VN")} VNĐ
                    </p>
                    <p className="mb-1">
                      <strong>Ngày thanh toán:</strong>{" "}
                      {p.paidAt ? p.paidAt.replace("T", " ") : "(Chưa thanh toán)"}
                    </p>
                  </div>
                </div>

                <p className="mb-1 mt-2">
                  <strong>Mã đơn:</strong> #{p.orderId}
                </p>

                <button
                  className="btn btn-info btn-sm mt-2"
                  onClick={() => toggleDetails(p.paymentId)}
                >
                  {showDetails[p.paymentId] ? "Ẩn chi tiết" : "Xem chi tiết"}
                </button>

                {showDetails[p.paymentId] && (
                  <div className="mt-3 border-top pt-3">
                    <div className="row">
                      <div className="col-md-6">
                        <p className="mb-1">
                          <strong>Loại giao dịch:</strong> {p.type}
                        </p>
                        <p className="mb-1">
                          <strong>Phương thức:</strong> {p.paymentMethod}
                        </p>
                        <p className="mb-1">
                          <strong>Mã giao dịch:</strong>{" "}
                          {p.transactionCode || "(Không có)"}
                        </p>
                      </div>
                      <div className="col-md-6">
                        <p className="mb-1">
                          <strong>Trạng thái đơn hàng:</strong>{" "}
                          {p.orderStatus || "(Không có)"}
                        </p>
                        <p className="mb-1">
                          <strong>Ngày tạo giao dịch:</strong>{" "}
                          {p.createdAt ? p.createdAt.replace("T", " ") : "(Không có)"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <h6 className="mt-3">Sách trong đơn:</h6>

                {(!p.books || p.books.length === 0) && (
                  <p className="text-muted">(Không có sách trong giao dịch)</p>
                )}

                {p.books &&
                  p.books.map((b) => (
                    <div
                      key={b.copyId}
                      className="d-flex align-items-center border-bottom py-2"
                    >
                      <img
                        src={b.image}
                        alt={b.bookName}
                        style={{
                          width: "60px",
                          height: "80px",
                          objectFit: "cover",
                          borderRadius: "5px",
                          marginRight: "15px",
                        }}
                      />
                      <div>
                        <div className="fw-bold">{b.bookName}</div>
                        <div>
                          Ngày mượn:{" "}
                          {b.borrowedDate
                            ? b.borrowedDate.slice(0, 10)
                            : "(Không có)"}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}

        {/* PHÂN TRANG */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center my-3 gap-2">
            <button
              className="btn btn-outline-primary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Trang trước
            </button>

            <span className="fw-bold align-self-center">
              {currentPage} / {totalPages}
            </span>

            <button
              className="btn btn-outline-primary"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Trang sau
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default PaymentHistoryPage;