import { useEffect, useState, useContext } from "react";
import api from "../../api/axios";
import { AuthContext } from "../../api/AuthProvider";
import { showError, showSuccess } from "../../components/Alert";
import DetailBorrowOrderModal from "./DetailModal";
import RefundDepositModal from "./RefundDepositModal";

function LibrarianBorrowRequest() {
  const { account, loadingAccount } = useContext(AuthContext);

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);

  const [statusFilter, setStatusFilter] = useState({
    pending: false,
    approved: false,
    returned: false,
    overdue: false,
    bought: false,
    cancelled: false,
  });

  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundPayment, setRefundPayment] = useState(null);

  // =============================================================
  // CHẶN FETCH KHI LOGOUT → KHÔNG BỊ RELOAD TRANG NỮA
  // =============================================================
  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    if (!token) return; // fix bug reload khi logout

    try {
      const activeStatus = Object.keys(statusFilter).filter(
        (key) => statusFilter[key] === true
      );

      const res = await api.get("/librarian/borrow-request", {
        params: {
          page,
          size,
          keyword: search.trim(),
          statuses:
            activeStatus.length > 0 ? activeStatus.join(",") : undefined,
        },
        headers: { Authorization: `Bearer ${token}` },
      });

      setOrders(res.data.result.content);
      setTotalPages(res.data.result.totalPages);
    } catch (err) {
      console.error(err);
      showError("Không thể tải danh sách đơn mượn!");
    }
  };

  // =============================================================
  // FETCH KHI ACCOUNT ĐÃ LOAD & LÀ LIBRARIAN
  // =============================================================
  useEffect(() => {
    if (loadingAccount) return;
    if (!account) return; // tránh khi logout
    if (account.role.roleName !== "librarian") return;

    fetchOrders();
  }, [account, loadingAccount, page, search, size]);

  // =============================================================
  // FETCH KHI ĐỔI FILTER — nhưng CHẶN nếu account null
  // =============================================================
  useEffect(() => {
    if (!account) return;
    setPage(0);
    fetchOrders();
  }, [statusFilter, account]);

  // =============================================================
  // APPROVE ORDER
  // =============================================================
  const approveOrder = async (orderId) => {
    try {
      await api.put(
        `/borrow/online/${orderId}/approve`,
        {},
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      showSuccess("Duyệt đơn thành công!");
      fetchOrders();
    } catch (err) {
      console.error(err);
      showError("Không thể duyệt đơn!");
    }
  };

  // =============================================================
  // UPDATE STATUS
  // =============================================================
  const updateStatus = async (orderId, status, condition) => {
    try {
      await api.put(
        `/librarian/borrow-request/${orderId}`,
        {},
        {
          params: { status, condition },
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      showSuccess("Cập nhật trạng thái thành công!");
      fetchOrders();
    } catch (err) {
      console.error(err);
      showError("Lỗi cập nhật trạng thái!");
    }
  };

  // =============================================================
  // OPEN DETAIL MODAL
  // =============================================================
  const openDetail = async (orderId) => {
    try {
      const res = await api.get(`/librarian/borrow-request/${orderId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setSelectedOrder(res.data.result);
      setShowDetailModal(true);
    } catch (err) {
      console.error(err);
      showError("Không lấy được chi tiết đơn!");
    }
  };

  // =============================================================
  // OPEN REFUND MODAL
  // =============================================================
  const openRefund = async (orderId) => {
    try {
      const res = await api.get(`/librarian/borrow-request/${orderId}/refund`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setRefundPayment(res.data.result);
      setShowRefundModal(true);
    } catch (err) {
      console.error(err);
      showError("Không có yêu cầu hoàn cọc!");
    }
  };
  const statusLabels = {
    pending: "Đang chờ",
    approved: "Đã duyệt",
    returned: "Đã trả",
    overdue: "Quá hạn",
    bought: "Đã mua",
    cancelled: "Đã hủy",
  };
  // =============================================================
  // RENDER UI
  // =============================================================
  return (
    <div className="container-fluid py-4" style={{ marginTop: "60px" }}>
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-start flex-wrap mb-4">
        <h2 className="fw-bold text-primary">Yêu cầu mượn & trả sách</h2>

        {/* FILTER + SEARCH */}
        <div className="d-flex flex-column align-items-end">
          <div className="d-flex flex-wrap gap-2 mb-2">
            {[
              "pending",
              "approved",
              "returned",
              "overdue",
              "bought",
              "cancelled",
            ].map((st) => (
              <button
                key={st}
                className={`btn btn-sm ${
                  statusFilter[st] ? "btn-primary" : "btn-outline-secondary"
                }`}
                style={{ textTransform: "capitalize" }}
                onClick={() =>
                  setStatusFilter({ ...statusFilter, [st]: !statusFilter[st] })
                }
              >
                {statusLabels[st]}
              </button>
            ))}
          </div>

          <div className="input-group" style={{ width: "260px" }}>
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Tên người mượn / mã đơn..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-responsive shadow-sm border rounded">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-primary">
            <tr>
              <th>Mã đơn</th>
              <th>Người mượn</th>
              <th>Ngày mượn</th>
              <th>Ngày tính phí</th>
              <th>Hạn trả</th>
              <th>Trạng thái</th>
              <th>Ngày trả</th>
              <th>Số sách</th>
              <th>Action</th>
              <th>GHN</th>
            </tr>
          </thead>

          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center py-4 text-muted">
                  Không có đơn nào.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.orderId}>
                  <td>{o.orderId}</td>

                  <td>
                    {o.borrowerName ||
                      (o.receiverName
                        ? `${o.receiverName} (${o.receiverPhone})`
                        : "—")}
                  </td>

                  <td>{new Date(o.borrowDate).toLocaleString("vi-VN")}</td>

                  <td>
                    {o.feeStartDate
                      ? new Date(o.feeStartDate).toLocaleString("vi-VN")
                      : ""}
                  </td>

                  <td>
                    {o.returnDeadline
                      ? new Date(o.returnDeadline).toLocaleString("vi-VN")
                      : ""}
                  </td>

                  <td>
                    {o.orderStatus === "pending" ? (
                      <button
                        className="btn btn-warning btn-sm fw-bold"
                        onClick={() => approveOrder(o.orderId)}
                      >
                        Duyệt
                      </button>
                    ) : (
   <span
  className={`badge px-3 py-2 text-capitalize ${
o.orderStatus === "approved"
  ? "bg-success text-light" 
      : o.orderStatus === "returned"
  ? "bg-success-subtle text-dark"
      : o.orderStatus === "overdue"
      ? "bg-danger"      
      : o.orderStatus === "bought"
          ? "bg-danger-subtle text-dark" 
      : o.orderStatus === "cancelled"
      ? "bg-dark"        
      : "bg-info text-dark"   
  }`}
>
  {statusLabels[o.orderStatus]}
</span>
                    )}
                  </td>

                  <td>
                    {o.actualReturnDate
                      ? new Date(o.actualReturnDate).toLocaleString("vi-VN")
                      : ""}
                  </td>

                  <td className="fw-bold">{o.totalCopies}</td>

                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => openDetail(o.orderId)}
                      >
                        Chi tiết
                      </button>

                      {(o.orderStatus === "pending" ||
                        (o.orderStatus === "approved" && o.ghnOrderCode)) && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            updateStatus(o.orderId, "cancelled");
                          }}
                        >
                          Hủy
                        </button>
                      )}

                      {(o.orderStatus === "returned" ||
                        o.orderStatus === "cancelled") &&
                        o.hasPendingRefund && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => openRefund(o.orderId)}
                          >
                            Hoàn cọc
                          </button>
                        )}
                    </div>
                  </td>

                  <td>
                    {o.shippingFee != null && o.ghnOrderCode ? (
                      <a
                        className="btn btn-sm btn-warning text-white"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={`https://donhang.ghn.vn/?order_code=${o.ghnOrderCode}`}
                      >
                        GHN
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* Pagination Row */}
      <div className="d-flex justify-content-between align-items-center mt-4 px-3">
        {/* LEFT: Select size */}
        <div className="d-flex align-items-center gap-2">
          <span className="fw-semibold">Hiển thị:</span>

          <select
            className="form-select form-select-sm"
            style={{ width: "90px" }}
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setPage(0);
            }}
          >
            <option value={5}>5 / trang</option>
            <option value={10}>10 / trang</option>
            <option value={15}>15 / trang</option>
            <option value={20}>20 / trang</option>
          </select>
        </div>

        {/* RIGHT: Pagination */}
        <nav>
          <ul className="pagination mb-0">
            {/* FIRST */}
            <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(0)}>
                Đầu
              </button>
            </li>

            {/* PREV */}
            <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(page - 1)}>
                «
              </button>
            </li>

            {/* SLIDING WINDOW */}
            {(() => {
              const windowSize = 5;
              let start = Math.max(0, page - 2);
              let end = Math.min(totalPages - 1, start + windowSize - 1);

              if (end - start + 1 < windowSize) {
                start = Math.max(0, end - windowSize + 1);
              }

              return Array.from({ length: end - start + 1 }, (_, i) => {
                const pageIndex = start + i;
                return (
                  <li
                    key={pageIndex}
                    className={`page-item ${
                      page === pageIndex ? "active" : ""
                    }`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setPage(pageIndex)}
                    >
                      {pageIndex + 1}
                    </button>
                  </li>
                );
              });
            })()}

            {/* NEXT */}
            <li
              className={`page-item ${
                page + 1 >= totalPages ? "disabled" : ""
              }`}
            >
              <button className="page-link" onClick={() => setPage(page + 1)}>
                »
              </button>
            </li>

            {/* LAST */}
            <li
              className={`page-item ${
                page === totalPages - 1 ? "disabled" : ""
              }`}
            >
              <button
                className="page-link"
                onClick={() => setPage(totalPages - 1)}
              >
                Cuối
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* MODALS */}
      {showDetailModal && selectedOrder && (
        <DetailBorrowOrderModal
          order={selectedOrder}
          onClose={() => {
            setShowDetailModal(false);
            fetchOrders();
          }}
          openRefundModal={(id) => openRefund(id)}
        />
      )}

      {showRefundModal && refundPayment && (
        <RefundDepositModal
          open={showRefundModal}
          payment={refundPayment}
          onClose={() => {
            setShowRefundModal(false);
            setRefundPayment(null);
          }}
          onSuccess={() => {
            setShowRefundModal(false);
            setRefundPayment(null);
            fetchOrders();
          }}
        />
      )}
    </div>
  );
}

export default LibrarianBorrowRequest;
