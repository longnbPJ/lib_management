import { useState } from "react";
import api from "../../api/axios";
import { showError, showSuccess } from "../../components/Alert";

function RefundDepositModal({ open, payment, onClose, onSuccess }) {
  const [method, setMethod] = useState("cash");
  const [loading, setLoading] = useState(false);

  if (!open || !payment) return null;

  const hasBankInfo =
    !!payment.bankCode &&
    !!payment.bankAccountNumber &&
    Number(payment.amount) > 0;

  const qrUrl = hasBankInfo
    ? `https://img.vietqr.io/image/${payment.bankCode}-${payment.bankAccountNumber}-compact2.png?amount=${Number(
        payment.amount
      )}&addInfo=Hoan%20coc%20don%20%23${payment.orderId}`
    : null;

  const handleConfirm = async () => {
    try {
      setLoading(true);

      const finalMethod = hasBankInfo ? method : "cash";

      await api.post(
        `/librarian/borrow-request/${payment.orderId}/refund/confirm`,
        {},
        {
          params: { method: finalMethod },
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      showSuccess("Hoàn cọc thành công!");
      setLoading(false);
      onSuccess && onSuccess();
    } catch (err) {
      console.error(err);
      setLoading(false);
      showError("Lỗi khi xác nhận hoàn cọc!");
    }
  };

  return (
    <div className="modal-overlay" style={overlayStyle}>
      <div className="modal-content refund-modal" style={modalStyle}>
        <h2 style={titleStyle}>
          Hoàn cọc đơn #{payment.orderId}
        </h2>

        {/* Thông tin giao dịch */}
        <div style={sectionStyle}>
          <h4 style={sectionTitle}>Thông tin hoàn cọc</h4>

          <div style={infoRow}>
            <span style={label}>Mã giao dịch:</span>
            <span style={value}>{payment.transactionCode}</span>
          </div>

          <div style={infoRow}>
            <span style={label}>Số tiền hoàn:</span>
            <span style={{ ...value, color: "#d9534f", fontWeight: 700 }}>
              {Number(payment.amount).toLocaleString("vi-VN")} đ
            </span>
          </div>

          <div style={infoRow}>
            <span style={label}>Trạng thái hiện tại:</span>
            <span style={value}>{payment.status}</span>
          </div>

          <div style={infoRow}>
            <span style={label}>Thời gian tạo:</span>
            <span style={value}>
              {payment.createdAt
                ? new Date(payment.createdAt).toLocaleString("vi-VN")
                : ""}
            </span>
          </div>
        </div>

        {/* Chọn phương thức */}
        <div style={sectionStyle}>
          <h4 style={sectionTitle}>Phương thức hoàn cọc</h4>

          <div style={methodContainer}>
            <label style={radioLabel}>
              <input
                type="radio"
                name="refundMethod"
                value="cash"
                checked={method === "cash" || !hasBankInfo}
                onChange={() => setMethod("cash")}
              />
              <span>Tiền mặt tại quầy</span>
            </label>

            {hasBankInfo && (
              <label style={radioLabel}>
                <input
                  type="radio"
                  name="refundMethod"
                  value="bank_transfer"
                  checked={method === "bank_transfer"}
                  onChange={() => setMethod("bank_transfer")}
                />
                <span>Chuyển khoản ngân hàng</span>
              </label>
            )}
          </div>
        </div>

        {/* QR chuyển khoản */}
        {hasBankInfo && method === "bank_transfer" && qrUrl && (
          <div style={sectionStyle}>
            <h4 style={sectionTitle}>Thông tin chuyển khoản</h4>

            <div style={infoRow}>
              <span style={label}>Ngân hàng:</span>
              <span style={value}>{payment.bankName || "Không rõ"}</span>
            </div>

            <div style={infoRow}>
              <span style={label}>Số tài khoản:</span>
              <span style={value}>{payment.bankAccountNumber}</span>
            </div>

            <p style={{ fontSize: "12px", marginTop: "6px", color: "#666" }}>
              Quét QR để chuyển nhanh đúng số tiền
            </p>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <img
                src={qrUrl}
                alt="QR chuyển khoản"
                style={qrStyle}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={footerStyle}>
          <button
            className="btn-cancel"
            onClick={onClose}
            disabled={loading}
            style={cancelBtn}
          >
            Đóng
          </button>

          <button
            className="btn-confirm"
            onClick={handleConfirm}
            disabled={loading}
            style={confirmBtn}
          >
            {loading ? "Đang xử lý..." : "Xác nhận hoàn cọc"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =======================
   STYLE DEFINITIONS
======================= */

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.45)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalStyle = {
  width: "90%",    
  maxWidth: "480px", 
  maxHeight: "90vh",  
  overflowY: "auto", 
  background: "#fff",
  borderRadius: "14px",
  padding: "24px",
  boxShadow: "0 8px 22px rgba(0,0,0,0.18)",
  animation: "fadeIn 0.2s ease",
  fontFamily: "Inter, sans-serif",
  boxSizing: "border-box",
};


const titleStyle = {
  fontSize: "22px",
  marginBottom: "18px",
  fontWeight: 700,
  color: "#1a1a27",
};

const sectionStyle = {
  marginBottom: "20px",
  background: "#f8f9fc",
  padding: "14px 16px",
  borderRadius: "10px",
  border: "1px solid #e3e6f0",
};

const sectionTitle = {
  fontSize: "15px",
  fontWeight: 600,
  marginBottom: "12px",
  color: "#374151",
};

const infoRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "6px",
};

const label = {
  color: "#555",
  fontSize: "14px",
};

const value = {
  fontSize: "14px",
  color: "#222",
  fontWeight: 500,
};

const methodContainer = {
  display: "flex",
  gap: "18px",
  marginTop: "8px",
};

const radioLabel = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  fontSize: "14px",
  cursor: "pointer",
};

const qrStyle = {
  width: "200px",
  height: "200px",
  padding: "10px",
  background: "#fff",
  borderRadius: "12px",
  border: "1px solid #ddd",
};

const footerStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "12px",
  marginTop: "15px",
};

const cancelBtn = {
  padding: "8px 16px",
  background: "#e5e7eb",
  borderRadius: "8px",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};

const confirmBtn = {
  padding: "8px 18px",
  background: "#2563eb",
  color: "white",
  borderRadius: "8px",
  fontWeight: 700,
  border: "none",
  cursor: "pointer",
  transition: "0.2s",
};

export default RefundDepositModal;
