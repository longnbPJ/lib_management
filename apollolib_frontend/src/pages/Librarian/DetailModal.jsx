import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Modal, Button, Table, Badge } from "react-bootstrap";
import { showError, showSuccess } from "../../components/Alert";

function DetailBorrowOrderModal({ order, onClose, openRefundModal }) {
  const [copies, setCopies] = useState([]);
  const isReadOnly = order.orderStatus !== "approved";

  useEffect(() => {
    if (order?.copies) {
      setCopies(
        order.copies.map((c) => ({
          ...c,
          returnCondition:
            c.returnBookCopyCondition ?? c.bookCopyCondition ?? 1,
        }))
      );
    }
  }, [order]);

  const handleConditionChange = (index, value) => {
    const updated = [...copies];

    if (value > updated[index].bookCopyCondition) {
      showError("Trạng thái trả không được lớn hơn lúc mượn!");
      value = updated[index].bookCopyCondition;
    }

    updated[index].returnCondition = value;
    setCopies(updated);
  };

  const submitOne = async (copyId, condition) => {
    try {
      await api.put(
        `/librarian/borrow-request/${order.orderId}/detail/${copyId}`,
        { condition },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      showSuccess("Cập nhật trạng thái trả thành công!");
    } catch (err) {
      console.error(err);
      showError("Lỗi cập nhật!");
    }
  };

  const updateOrderStatus = async (newStatus) => {
    try {
      await api.put(
        `/librarian/borrow-request/${order.orderId}`,
        {},
        {
          params: { status: newStatus },
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      showSuccess("Cập nhật trạng thái đơn thành công!");
    } catch (err) {
      console.error(err);
      showError("Lỗi cập nhật trạng thái đơn!");
    }
  };

  const handleFullReturn = async () => {
    try {
      for (const c of copies) {
        await api.put(
          `/librarian/borrow-request/${order.orderId}/detail/${c.copyId}`,
          { condition: c.returnCondition },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
      }

      await api.put(
        `/librarian/borrow-request/${order.orderId}`,
        {},
        {
          params: { status: "returned" },
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      const refundRes = await api.get(
        `/librarian/borrow-request/${order.orderId}/refund`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      onClose();

      if (refundRes.data.result) openRefundModal(order.orderId);

      showSuccess("Đã đánh dấu trả sách – vui lòng hoàn cọc!");
    } catch (err) {
      console.error(err);
      showError("Lỗi khi đánh dấu trả sách!");
    }
  };

  // ===================== TÍNH TOÁN ĐÚNG THEO LOGIC GỐC ======================
  const damageFee = copies.reduce((sum, c) => {
    const damage =
      (c.bookCopyCondition - c.returnCondition) *
      (c.finalPrice / c.bookCopyCondition);
    return sum + Math.max(damage, 0);
  }, 0);

  const lateFee = order.extraFeeTotal ? order.extraFeeTotal - damageFee : 0;

  let calculatedLateFee = 0;
  if (order.actualReturnDate && order.feeStartDate) {
    const start = new Date(order.feeStartDate);
    const end = new Date(order.actualReturnDate);
    const diffDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
    calculatedLateFee = diffDays > 0 ? diffDays * order.extraFeePerDay : 0;
  }

  const refundedAmount = order.depositAmount - order.extraFeeTotal;
  const collectedAmount = order.totalAmount - refundedAmount;
  const baseRentFee = Number(order.baseFee) * order.totalCopies;
  let discount =
    order.discountAmount || (baseRentFee * order.discountPercent) / 100;
  const rentFeeFinal = baseRentFee - discount;
  const tienthue = rentFeeFinal / order.totalCopies;
  const tiengiam = discount;

  return (
    <Modal show={true} onHide={onClose} size="xl" centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>Chi tiết đơn #{order.orderId}</Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ maxHeight: "75vh", overflowY: "auto" }}>
        {/* ========== THÔNG TIN NGÀY ========== */}
        <div className="mb-3">
          <div className="alert alert-success">
            <strong>Ngày mượn: </strong>
            {order.borrowDate
              ? new Date(order.borrowDate).toLocaleString("vi-VN")
              : "--"}
          </div>

          <div className="alert alert-danger">
            <strong>Hạn trả: </strong>
            {order.returnDeadline
              ? new Date(order.returnDeadline).toLocaleString("vi-VN")
              : "--"}
          </div>

          <div className="alert alert-warning">
            <strong>Ngày bắt đầu tính phí: </strong>
            {order.feeStartDate
              ? new Date(order.feeStartDate).toLocaleString("vi-VN")
              : "--"}
          </div>

          <strong>Trạng thái: </strong>
          <Badge
            className={`ms-2 px-3 py-2 text-capitalize ${
              order.orderStatus === "approved"
                ? "bg-success text-light"
                : order.orderStatus === "returned"
                ? "bg-success-subtle text-dark"
                : order.orderStatus === "overdue"
                ? "bg-danger text-light"
                : order.orderStatus === "bought"
                ? "bg-danger-subtle text-dark"
                : order.orderStatus === "cancelled"
                ? "bg-dark text-light"
                : "bg-info text-dark"
            }`}
          >
            {order.orderStatus === "pending"
              ? "Chờ duyệt"
              : order.orderStatus === "approved"
              ? "Đã duyệt"
              : order.orderStatus === "returned"
              ? "Đã trả"
              : order.orderStatus === "overdue"
              ? "Quá hạn"
              : order.orderStatus === "cancelled"
              ? "Đã hủy"
              : order.orderStatus === "bought"
              ? "Đã mua"
              : "Không xác định"}
          </Badge>
        </div>

        {/* ========== THÔNG TIN CHI PHÍ ========== */}
        <div style={{ display: "flex", gap: "16px" }}>
          <div
            style={{
              flex: 1,
              marginTop: "12px",
              padding: "12px",
              background: "#f8fafc",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
            }}
          >
            <h4
              style={{
                fontSize: "14px",
                marginBottom: "10px",
                color: "#475569",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Thông tin chi phí
            </h4>

            <div style={{ marginBottom: "6px" }}>
              <strong style={{ color: "#334155" }}>Tổng số sách:</strong>{" "}
              <span style={{ fontWeight: 600 }}>{order.totalCopies}</span>
            </div>

            {order.promotionCode && (
              <div style={{ marginBottom: "6px" }}>
                <strong style={{ color: "#dc2626" }}>Khuyến mãi</strong>{" "}
                <span style={{ fontWeight: 600 }}>
                  ({order.promotionCode}):{" "}
                </span>
                {tiengiam}đ
              </div>
            )}
            {order.shippingFee != null && order.shippingFee > 0 && (
              <div style={{ marginBottom: "6px" }}>
                <strong style={{ color: "#0f766e" }}>Phí vận chuyển:</strong>{" "}
                <span>{order.shippingFee.toLocaleString("vi-VN")} đ</span>
              </div>
            )}
            <div style={{ marginBottom: "6px" }}>
              <strong style={{ color: "#334155" }}>Tiền thuê:</strong>{" "}
              <span style={{ fontWeight: 600 }}>
                {order.totalCopies} x{" "}
                {tienthue != null ? tienthue.toLocaleString("vi-VN") : "--"} đ
              </span>
            </div>

            <div style={{ marginBottom: "6px" }}>
              <strong style={{ color: "#334155" }}>Tiền cọc:</strong>{" "}
              <span style={{ fontWeight: 600 }}>
                {order.depositAmount != null
                  ? order.depositAmount.toLocaleString("vi-VN")
                  : "--"}{" "}
                đ
              </span>
            </div>
            <div style={{ marginBottom: "6px" }}>
              <strong style={{ color: "#334155" }}>
                Tổng tiền (
                <span style={{ color: "#d97706", fontWeight: 700 }}>cọc</span>
                {" + "}
                <span style={{ color: "#1d4ed8", fontWeight: 700 }}>thuê</span>
                {order.shippingFee != null && order.shippingFee > 0 && (
                  <>
                    {" + "}
                    <span style={{ color: "#0f766e", fontWeight: 700 }}>
                      ship
                    </span>
                  </>
                )}
                ):
              </strong>{" "}
              <span>
                {order.totalAmount != null
                  ? order.totalAmount.toLocaleString("vi-VN")
                  : "--"}{" "}
                đ
              </span>
            </div>

            <div style={{ marginBottom: "6px" }}>
              <strong style={{ color: "#334155" }}>Phí trễ hạn:</strong>{" "}
              <span style={{ fontWeight: 600 }}>
                {order.extraFeePerDay != null
                  ? order.extraFeePerDay.toLocaleString("vi-VN")
                  : "--"}{" "}
                đ/ngày
              </span>
            </div>

            <div style={{ marginBottom: "0" }}>
              <strong style={{ color: "#334155" }}>Phí hỏng sách:</strong>{" "}
              <span style={{ fontWeight: 600 }}>
                {damageFee.toLocaleString("vi-VN")} đ
              </span>
            </div>
          </div>

          {order.orderStatus === "returned" && (
            <div
              style={{
                flex: 1,

                marginTop: "12px",
                padding: "12px",
                background: "#eef2ff",
                borderRadius: "8px",
                border: "1px solid #c7d2fe",
              }}
            >
              <h4
                style={{
                  fontSize: "14px",
                  marginBottom: "10px",
                  color: "#3730a3",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Thông tin sau khi trả sách
              </h4>

              <div style={{ marginBottom: "6px" }}>
                <strong style={{ color: "#1e3a8a" }}>Tiền cọc:</strong>{" "}
                <span style={{ fontWeight: 600 }}>
                  {order.depositAmount?.toLocaleString("vi-VN")} đ
                </span>
              </div>

              <div style={{ marginBottom: "6px" }}>
                <strong style={{ color: "#1e3a8a" }}>Phí trễ hạn:</strong>{" "}
                <span style={{ fontWeight: 600 }}>
                  {calculatedLateFee?.toLocaleString("vi-VN")} đ
                </span>
              </div>

              <div style={{ marginBottom: "6px" }}>
                <strong style={{ color: "#1e3a8a" }}>Phí hỏng sách:</strong>{" "}
                <span style={{ fontWeight: 600 }}>
                  {damageFee.toLocaleString("vi-VN")} đ
                </span>
              </div>

              <div style={{ marginBottom: "6px" }}>
                <strong style={{ color: "#1e3a8a" }}>Số tiền đã hoàn:</strong>{" "}
                <span style={{ fontWeight: 600 }}>
                  {refundedAmount > 0
                    ? refundedAmount.toLocaleString("vi-VN") + " đ"
                    : "Chưa hoàn"}
                </span>
              </div>

              <div style={{ marginBottom: "0" }}>
                <strong style={{ color: "#1e3a8a" }}>Số tiền thu được:</strong>{" "}
                <span style={{ fontWeight: 700, color: "#0f172a" }}>
                  {collectedAmount.toLocaleString("vi-VN")} đ
                </span>
              </div>
            </div>
          )}
        </div>
        {/* ========== BẢNG COPY ========== */}
        <h5 className="fw-bold mt-3">Danh sách bản sao</h5>

        <Table bordered hover responsive className="mt-2">
          <thead className="table-primary">
            <tr>
              <th>ISBN</th>
              <th>Tên sách</th>
              <th>Mã copy</th>
              <th>Trạng thái lúc mượn</th>
              <th>Giá trị</th>
              <th>Trạng thái khi trả</th>
            </tr>
          </thead>

          <tbody>
            {copies.length > 0 ? (
              copies.map((c, i) => (
                <tr key={i}>
                  <td>{c.isbn}</td>
                  <td>{c.bookName}</td>
                  <td>{c.copyCode}</td>
                  <td>{c.bookCopyCondition}</td>
                  <td>{c.finalPrice?.toLocaleString("vi-VN")} đ</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max={c.bookCopyCondition}
                      step="0.1"
                      className="form-control"
                      value={c.returnCondition}
                      disabled={isReadOnly}
                      onChange={(e) =>
                        handleConditionChange(i, Number(e.target.value))
                      }
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-3 text-muted">
                  Không có bản sao nào.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Modal.Body>

      {/* ========== FOOTER ACTIONS ========== */}
      <Modal.Footer>
        {order.orderStatus === "pending" && (
          <Button
            variant="warning"
            onClick={() => updateOrderStatus("approved")}
          >
            Duyệt đơn
          </Button>
        )}

        {order.orderStatus === "approved" && (
          <Button variant="success" onClick={handleFullReturn}>
            Đánh dấu trả sách
          </Button>
        )}

        <Button variant="secondary" onClick={onClose}>
          Đóng
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default DetailBorrowOrderModal;
