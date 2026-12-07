import React, { useEffect, useState, useContext, useMemo } from "react";
import { AuthContext } from "../../api/AuthProvider";
import HeaderHome from "../../components/HederHome";
import Footer from "../../components/Footer";
import { Link, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { showError, showSuccess } from "../../components/Alert";
import api from "../../api/axios";
import SidebarHome from "../../components/SidebarHome";

// ============================
// HÀM LOẠI BỎ DẤU TIẾNG VIỆT
// ============================
function removeVietnameseTones(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

const formatMoney = (v) =>
  v?.toLocaleString("vi-VN", { minimumFractionDigits: 0 }) + "₫";

function BorrowOrdersPage() {
  const { account, logout } = useContext(AuthContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Search + Filter
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Lọc theo khoảng thời gian
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateError, setDateError] = useState("");

  // Toggle details
  const [showDetails, setShowDetails] = useState({});

  // Modal hủy đơn
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [pendingCancelOrderId, setPendingCancelOrderId] = useState(null);
  const [agreeRules, setAgreeRules] = useState(false);

  // ============================
  // PHÂN TRANG FE
  // ============================
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Reset trang khi thay đổi filter
  useEffect(() => {
    setCurrentPage(1);
  }, [searchKeyword, startDate, endDate, filterStatus]);

  // ============================
  // Load đơn đang mượn
  // ============================
  useEffect(() => {
    if (!account) return;

    setLoading(true);
    api
      .get(`/borrow/current-orders`, {
        params: { accountId: account.accountId },
      })
      .then((res) => {
        // hỗ trợ cả 2 kiểu response:
        // 1) res.data là mảng
        // 2) res.data.result là mảng
        const data = Array.isArray(res.data) ? res.data : res.data?.result;
        setOrders(data || []);
      })
      .catch((err) => {
        console.error("Error loading orders:", err);
        setOrders([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [account]);

  // ============================
  // FILTER KEYWORD
  // ============================
  const normalizedKeyword = removeVietnameseTones(
    searchKeyword.trim().toLowerCase()
  );

  const matchesKeyword = (order) => {
    if (!normalizedKeyword) return true;

    if (normalizedKeyword.startsWith("#")) {
      const id = normalizedKeyword.substring(1);
      return String(order.orderId) === id;
    }

    const bookNames = removeVietnameseTones(
      (order.books || [])
        .map((b) => b.bookName)
        .join(" ")
        .toLowerCase()
    );

    return (
      bookNames.includes(normalizedKeyword) ||
      String(order.orderId).includes(normalizedKeyword)
    );
  };

  // ============================
  // FILTER DATE RANGE
  // ============================
  const matchesDateRange = (order) => {
    if (dateError) return false;

    if (!startDate && !endDate) return true;

    const borrow = order.borrowDate?.slice(0, 10);
    if (!borrow) return false;

    let ok = true;

    if (startDate) ok = ok && borrow >= startDate;
    if (endDate) ok = ok && borrow <= endDate;

    return ok;
  };

  // ============================
  // FILTER STATUS
  // ============================
  const matchesStatus = (order) => {
    if (!filterStatus) return true;
    return order.orderStatus === filterStatus;
  };

  // ============================
  // APPLY FILTERS + SORT (safe)
  // ============================
  const sortedOrders = useMemo(() => {
    // account null thì trả về rỗng luôn, không return component ở đây
    if (!account) return [];

    const filtered = orders.filter(
      (o) => matchesKeyword(o) && matchesDateRange(o) && matchesStatus(o)
    );

    return [...filtered].sort((a, b) => b.orderId - a.orderId);
  }, [
    account,
    orders,
    normalizedKeyword,
    startDate,
    endDate,
    filterStatus,
    dateError,
  ]);

  // ============================
  // PAGINATION
  // ============================
  const totalPages = Math.ceil(sortedOrders.length / pageSize);
  const paginatedOrders = sortedOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // ============================
  // Toggle Details
  // ============================
  const toggleDetails = (id) =>
    setShowDetails((prev) => ({ ...prev, [id]: !prev[id] }));

  // ============================
  // HỦY ĐƠN
  // ============================
  const cancelOrder = async (orderId) => {
    try {
      await api.post(`/borrow/cancel/${orderId}`, {});

      showSuccess("Đã hủy đơn thành công!");

      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId ? { ...o, orderStatus: "cancelled" } : o
        )
      );
    } catch (err) {
      showError("Hủy đơn thất bại.");
    }
  };

  const statusColors = {
    approved: { bg: "#E7F1FF", color: "#0051C7", label: "Đang mượn" },
    bought: { bg: "#E7F1FF", color: "#37cc6bff", label: "Đã mua" },
    overdue: { bg: "#FFE8E8", color: "#8a1172ff", label: "Trễ hạn" },
    pending: { bg: "#FFF4D2", color: "#D98200", label: "Chờ xử lý" },
    cancelled: { bg: "#F0F0F0", color: "#6C757D", label: "Đã hủy" },
    returned: { bg: "#E8F7EE", color: "#198754", label: "Đã trả" },
  };

  // Để return điều kiện SAU hook
  if (!account) return <Navigate to="/login" replace />;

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
        <h3 className="fw-bold mb-4">Đơn sách đang mượn</h3>

        {/* SEARCH + FILTER */}
        <div className="p-3 bg-white rounded-4 shadow-sm mb-4">
          <div className="d-flex flex-wrap gap-3 align-items-end">
            {/* Search */}
            <div className="flex-grow-1">
              <label className="form-label fw-semibold">Tìm kiếm</label>
              <input
                type="text"
                className="form-control shadow-sm"
                placeholder="Nhập tên sách hoặc mã đơn (#123)"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                style={{ borderRadius: "12px" }}
              />
            </div>

            {/* Từ ngày */}
            <div>
              <label className="form-label fw-semibold">Từ ngày</label>
              <input
                type="date"
                className="form-control shadow-sm"
                style={{ borderRadius: "12px", width: "180px" }}
                value={startDate}
                onChange={(e) => {
                  const value = e.target.value;
                  setStartDate(value);

                  if (endDate && value > endDate) {
                    setDateError(
                      "Ngày bắt đầu không thể lớn hơn ngày kết thúc."
                    );
                  } else {
                    setDateError("");
                  }
                }}
              />
            </div>

            {/* Đến ngày */}
            <div>
              <label className="form-label fw-semibold">Đến ngày</label>
              <input
                type="date"
                className="form-control shadow-sm"
                style={{ borderRadius: "12px", width: "180px" }}
                value={endDate}
                onChange={(e) => {
                  const value = e.target.value;
                  setEndDate(value);

                  if (startDate && value < startDate) {
                    setDateError(
                      "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu."
                    );
                  } else {
                    setDateError("");
                  }
                }}
              />
            </div>

            {/* Status */}
            <div>
              <label className="form-label fw-semibold">Trạng thái</label>
              <select
                className="form-select shadow-sm"
                style={{ width: "160px", borderRadius: "12px" }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">Tất cả</option>
                <option value="approved">Đang mượn</option>
                <option value="bought">Đã mua </option>
                <option value="overdue">Trễ hạn</option>
                <option value="returned">Đã trả</option>
                <option value="pending">Chờ xử lý</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>
          </div>

          {/* Lỗi ngày */}
          {dateError && (
            <div className="alert alert-danger mt-3 py-2">{dateError}</div>
          )}
        </div>

        {loading && (
          <div className="text-center my-3">
            <div className="spinner-border text-primary" />
          </div>
        )}

        {!loading && sortedOrders.length === 0 && !dateError && (
          <div className="alert alert-info text-center fw-semibold">
            Không có đơn nào phù hợp.
          </div>
        )}

        {/* LIST ORDERS */}
        {!loading &&
          paginatedOrders.map((order) => {
            const st = statusColors[order.orderStatus] || {};

            return (
              <div
                key={order.orderId}
                className="card mb-4 shadow-sm border-0 rounded-4"
              >
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="fw-bold mb-0">
                      Đơn #{order.orderId}{" "}
                      <span
                        className="badge ms-2"
                        style={{
                          background: st.bg,
                          color: st.color,
                          fontSize: "0.85rem",
                          padding: "6px 10px",
                          borderRadius: "8px",
                        }}
                      >
                        {st.label}
                      </span>
                    </h5>

                    {order.orderStatus === "pending" && (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => {
                          setPendingCancelOrderId(order.orderId);
                          setAgreeRules(false);
                          setShowCancelModal(true);
                        }}
                        style={{ borderRadius: "8px" }}
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>

                  {/* INFO */}
                  <div className="row mt-3">
                    <div className="col-md-6">
                      <p className="mb-1">
                        <strong>Ngày mượn:</strong>{" "}
                        {order.borrowDate?.slice(0, 10)}
                      </p>
                      <p className="mb-2">
                        <strong>Hạn trả:</strong>{" "}
                        <span
                          className={
                            order.orderStatus === "overdue" ? "text-danger" : ""
                          }
                        >
                          {order.returnDeadline?.slice(0, 10)}
                        </span>
                      </p>
                      <p className="mb-2">
                        <strong>Tổng tiền đơn:</strong>{" "}
                        <span className="fw-bold text-success">
                          {formatMoney(order.totalAmount)}
                        </span>
                      </p>
                    </div>

                    <div className="col-md-6 text-md-end">
                      <p className="mb-1">
                        <strong>Loại đơn:</strong>{" "}
                        {order.orderType === "borrow"
                          ? "Đơn mượn"
                          : order.orderType === "buy"
                            ? "Đơn mua"
                            : "Không xác định"}
                      </p>
                      <p className="mb-2">
                        <strong>Số tiền dự kiến nhận lại:</strong>{" "}
                        <span className="fw-bold text-success">
                          {formatMoney(order.refundAmount)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* DETAILS BUTTON */}
                  <button
                    className="btn btn-light border mt-2"
                    onClick={() => toggleDetails(order.orderId)}
                    style={{ borderRadius: "10px" }}
                  >
                    {showDetails[order.orderId]
                      ? "Ẩn chi tiết"
                      : "Xem chi tiết"}
                  </button>

                  {/* DETAIL BOX */}
                  {showDetails[order.orderId] && (
                    <div className="mt-3 p-3 bg-light rounded-4">
                      <div className="row">
                        <div className="col-md-6">
                          <p>
                            <strong>Ngày trả thực tế:</strong>{" "}
                            {order.actualReturnDate
                              ? order.actualReturnDate.slice(0, 10)
                              : "(Chưa trả)"}
                          </p>
                          <p>
                            <strong>Ngày tính phí:</strong>{" "}
                            {order.feeStartDate?.slice(0, 10)}
                          </p>
                          <p>
                            <strong>Phí cơ bản:</strong>{" "}
                            {formatMoney(order.baseFee)}
                          </p>
                          <p>
                            <strong>Phí phụ ngày:</strong>{" "}
                            {formatMoney(order.extraFeePerDay)}
                          </p>
                        </div>

                        <div className="col-md-6">
                          <p>
                            <strong>Địa chỉ nhận:</strong>{" "}
                            {order.deliveryAddress}
                          </p>
                          <p>
                            <strong>Người nhận:</strong> {order.receiverName}
                          </p>
                          <p>
                            <strong>SĐT:</strong> {order.receiverPhone}
                          </p>
                          <p>
                            <strong>Phí ship:</strong>{" "}
                            {order.shippingFee
                              ? formatMoney(order.shippingFee)
                              : "(Không có)"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* BOOK LIST */}
                  <h6 className="fw-bold mt-4">
                    Sách trong đơn ({order.books?.length || 0})
                  </h6>
                  {(order.books || []).map((b) => (
                    <div
                      key={b.copyId}
                      className="d-flex align-items-center border-bottom py-3"
                    >
                      <img
                        src={b.image}
                        alt={b.bookName}
                        style={{
                          width: "65px",
                          height: "85px",
                          objectFit: "cover",
                          borderRadius: "8px",
                          marginRight: "15px",
                        }}
                      />
                      <div>
                        <Link
                          to={`/book/${b.bookId}`}
                          className="fw-semibold text-dark"
                          style={{ textDecoration: "none" }}
                        >
                          {b.bookName}
                        </Link>
                        <div className="text-muted small">
                          Ngày mượn: {b.borrowedDate?.slice(0, 10)}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* GHN TRACKING */}
                  {(order.orderStatus === "approved" ||
                    order.orderStatus === "bought") &&
                    order.ghnOrderCode && (
                      <a
                        href={`https://donhang.ghn.vn/?order_code=${order.ghnOrderCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn mt-3 text-white"
                        style={{
                          backgroundColor: "#F05A28",
                          borderRadius: "10px",
                          padding: "8px 16px",
                          fontWeight: 600,
                        }}
                      >
                        Tra cứu GHN
                      </a>
                    )}
                </div>
              </div>
            );
          })}

        {/* PAGINATION */}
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

        {/* MODAL HỦY ĐƠN */}
        {showCancelModal && (
          <div
            className="modal fade show"
            style={{
              display: "block",
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 9999,
            }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Xác nhận hủy đơn</h5>
                  <button
                    className="btn-close"
                    onClick={() => setShowCancelModal(false)}
                  ></button>
                </div>

                <div className="modal-body">
                  <p className="fw-semibold">Nội quy hủy đơn:</p>
                  <ul>
                    <li>Đơn đã xử lý hoặc đang giao sẽ không thể hủy.</li>
                    <li>Hủy đơn nhiều lần có thể ảnh hưởng tài khoản.</li>
                    <li>Phí vận chuyển (nếu có) không được hoàn lại.</li>
                    <li>Lạm dụng hủy đơn sẽ bị kiểm tra.</li>
                  </ul>

                  <div className="form-check mt-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={agreeRules}
                      onChange={(e) => setAgreeRules(e.target.checked)}
                      id="agreeRules"
                    />
                    <label htmlFor="agreeRules" className="form-check-label">
                      Tôi đồng ý và muốn hủy đơn
                    </label>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowCancelModal(false)}
                  >
                    Đóng
                  </button>
                  <button
                    className="btn btn-danger"
                    disabled={!agreeRules}
                    onClick={async () => {
                      if (pendingCancelOrderId) {
                        await cancelOrder(pendingCancelOrderId);
                        setShowCancelModal(false);
                      }
                    }}
                  >
                    Hủy đơn
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default BorrowOrdersPage;
