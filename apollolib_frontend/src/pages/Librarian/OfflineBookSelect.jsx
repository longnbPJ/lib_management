import React, { useContext, useEffect, useState } from "react";
import api from "../../api/axios";
import { AuthContext } from "../../api/AuthProvider";
import { useNavigate, useLocation } from "react-router-dom";
import { showError, showSuccess } from "../../components/Alert";
import Decimal from "decimal.js";
import InvoiceModal from "./InvoiceModal";
import { useSearchParams } from "react-router-dom";

function OfflineBookSelect({ selectedUser }) {
  const [copies, setCopies] = useState([]);
  const [selectedCopies, setSelectedCopies] = useState([]);
  const [search, setSearch] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [mode, setMode] = useState("borrow");
  const { account, loadingAccount } = useContext(AuthContext);
  const [setting, setSetting] = useState(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState(null);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [invoiceData, setInvoiceData] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // =========================
  // Helper reload/reset
  // =========================
  const loadAllBookCopies = async () => {
    const res = await api.get("/bookcopys/available");
    setCopies(res.data);
  };

  const resetCart = () => {
    setSelectedCopies([]);
    setShowCart(false);
    setPromoCode("");
    setPromoMessage(null);
    setDiscountPercent(0);
  };

  const closeInvoiceAndReset = () => {
    setShowInvoice(false);
    resetCart();
    loadAllBookCopies();
  };

  // =========================
  // Check librarian role
  // =========================
  useEffect(() => {
    if (loadingAccount) return;
    if (!account || account.role.roleName !== "librarian") {
      showError("Bạn không có quyền truy cập trang này!");
      navigate("/");
    }
  }, [account, loadingAccount, navigate]);

  // load copies when user changes
  useEffect(() => {
    loadAllBookCopies();
  }, [selectedUser]);

  // reset promo when mode changes
  useEffect(() => {
    setDiscountPercent(0);
    setPromoMessage(null);
  }, [mode]);

  // load setting once
  useEffect(() => {
    api
      .get("/settings/latest")
      .then((res) => setSetting(res.data.result))
      .catch(() => showError("Không thể tải cấu hình phí mượn!"));
  }, []);

  // handle return from vnpay
  useEffect(() => {
    const st = location.state;
    if (!(st?.fromVnpay && st?.orderId)) return;

    (async () => {
      try {
        const res = await api.get(`/librarian/order/${st.orderId}`);

        setInvoiceData(res.data.result);
        setShowInvoice(true);
      } catch (e) {
        showError("Không thể tải hóa đơn sau VNPay");
      } finally {
        // xoá state sau khi đã xử lý xong
        navigate("/librarian/borrow", { replace: true, state: null });
      }
    })();
  }, [location.state, navigate]);

  const filtered = copies.filter((c) => {
    const s = search.toLowerCase();
    return (
      (c.bookName || "").toLowerCase().includes(s) ||
      (c.isbn || "").toLowerCase().includes(s) ||
      (c.copyCode || "").toLowerCase().includes(s)
    );
  });

  const handleAdd = (copy) => {
    if (!selectedCopies.find((c) => c.bookCopyId === copy.bookCopyId)) {
      setSelectedCopies([...selectedCopies, copy]);
    }
  };

  const removeCopy = (copyId) => {
    setSelectedCopies((prev) => prev.filter((c) => c.bookCopyId !== copyId));
  };

  const librarianId = account?.accountId;

  // === XỬ LÝ SUBMIT ===
  const handleSubmit = async () => {
    const request = {
      borrowerId: selectedUser ? selectedUser.accountId : null,
      createdById: librarianId,
      copies: selectedCopies.map((c) => c.bookCopyId),
      mode: mode,
      promotionCode: promoCode.trim() || null,
    };

    try {
      let response;

      if (paymentMethod === "cash") {
        // Tạo đơn không có payment link
        response = await api.post("/librarian/order", request);
        const orderId = response.data.result.orderId;

        // Lấy chi tiết hóa đơn để hiện modal
        const detail = await api.get(`/librarian/order/${orderId}`);
        setInvoiceData(detail.data.result);
        setShowInvoice(true);

        showSuccess("Tạo đơn offline thành công!");

        // reset giỏ + reload
        resetCart();
        loadAllBookCopies();

      } else if (paymentMethod === "vnpay") {
        // Tạo đơn + link thanh toán VNPay
        response = await api.post("/librarian/order/with-payment", request);

        const { paymentUrl, orderId } = response.data.result;

        if (paymentUrl) {
          showSuccess(
            `Đơn hàng #${orderId} đã được tạo! Đang chuyển đến trang thanh toán...`
          );

          // Redirect sang VNPay sau 2s
          setTimeout(() => {
            window.location.href = paymentUrl;
          }, 2000);
        } else {
          showError("Không thể tạo link thanh toán!");
        }
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || "Không thể tạo đơn offline.";
      showError(errorMsg);
    }
  };

  const handleApplyPromotion = async () => {
    if (!promoCode.trim()) {
      setPromoMessage("Vui lòng nhập mã.");
      setDiscountPercent(0);
      return;
    }

    try {
      const request = { code: promoCode.trim(), type: mode };
      const res = await api.put("/promotions/validate", request);

      if (res.data.code === 1000) {
        const percent = res.data.result.discountPercent;
        setDiscountPercent(percent);
        setPromoMessage(`Áp dụng mã giảm ${percent}% thành công!`);
      } else {
        setPromoMessage("Mã không hợp lệ.");
        setDiscountPercent(0);
      }
    } catch (err) {
      setPromoMessage("Mã không hợp lệ hoặc không dùng được.");
      setDiscountPercent(0);
    }
  };

  const totalDeposit = selectedCopies.reduce(
    (sum, item) => sum.plus(new Decimal(item.finalPrice || 0)),
    new Decimal(0)
  );

  const rentFee =
    mode === "borrow"
      ? new Decimal(setting?.baseFee || 0).times(selectedCopies.length)
      : new Decimal(0);

  const totalBeforeDiscount = totalDeposit.plus(rentFee);
  const discountBase = mode === "borrow" ? rentFee : totalDeposit;
  const discountAmount = discountBase.times(discountPercent).dividedBy(100);
  const totalAfterDiscount = totalBeforeDiscount.minus(discountAmount);
const formatVND = (value) => {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
};

  return (
    <div>
      {!selectedUser && (
        <div className="alert alert-warning">
          Không có user – hệ thống sẽ tạo đơn OFFLINE cho khách vãng lai.
        </div>
      )}

      <div className="alert alert-info d-flex justify-content-between align-items-center">
        <div>
          <strong>Đang xử lý cho:</strong>{" "}
          {selectedUser ? selectedUser.fullName : "Khách vãng lai"}
          <div className="small text-muted">
            {selectedUser ? selectedUser.phone : "Không có số điện thoại"} ·{" "}
            {selectedUser ? selectedUser.email : "Không có email"}
          </div>
        </div>

        <span className="badge bg-primary">
          {selectedUser ? selectedUser.userName : "OFFLINE"}
        </span>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          className="form-control"
          style={{ width: "70%" }}
          placeholder="Tìm theo ISBN, tên sách hoặc mã copy…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className="btn btn-dark ms-2"
          onClick={() => setShowCart(true)}
          style={{ backgroundColor: "red" }}
        >
          Giỏ ({selectedCopies.length})
        </button>
      </div>

      {selectedCopies.length > 0 && (
        <div className="mb-3 p-2 bg-light border rounded">
          <strong>Đã chọn:</strong>
          <div className="small mt-1">
            {selectedCopies.map((c) => (
              <span
                key={c.isbn}
                className="badge bg-primary me-2"
                style={{ cursor: "pointer" }}
                onClick={() => removeCopy(c.bookCopyId)}
                title="Bấm để xoá"
              >
                {c.isbn}
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ maxHeight: "300px", overflowY: "auto" }}>
        <table className="table table-bordered align-middle">
          <thead>
            <tr>
              <th>ISBN</th>
              <th>Mã Copy</th>
              <th>Tên sách</th>
              <th>Tình trạng (%)</th>
              <th>Tình trạng</th>
              <th>Giá</th>
              <th></th>
            </tr>
          </thead>
          <tbody style={{ fontSize: "12px" }}>
            {filtered.map((copy) => {
              const added = selectedCopies.some(
                (c) => c.bookCopyId === copy.bookCopyId
              );
              return (
                <tr key={copy.copyId}>
                  <td>{copy.isbn}</td>
                  <td>{copy.copyCode}</td>
                  <td>{copy.bookName}</td>
                  <td style={{ textAlign: "center" }}>
                    {new Decimal(copy.bookCopyCondition || 0)
                      .times(100)
                      .toFixed(0)}
                    %
                  </td>
                  <td>{copy.status}</td>
                  <td>
               {formatVND(new Decimal(copy.finalPrice || 0).toNumber())}
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm w-100 ${added ? "btn-secondary" : "btn-primary"
                        }`}
                      disabled={added}
                      onClick={() => !added && handleAdd(copy)}
                    >
                      {added ? "Đã thêm" : "+ Thêm"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* === MODAL GIỎ HÀNG === */}
      {showCart && (
        <div
          className="offcanvas-backdrop"
          onClick={() => setShowCart(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            zIndex: 1040,
          }}
        ></div>
      )}

      <div
        className={`offcanvas offcanvas-end ${showCart ? "show" : ""}`}
        style={{
          visibility: showCart ? "visible" : "hidden",
          zIndex: 1050,
        }}
      >
        <div className="offcanvas-header">
          <h5>Giỏ sách</h5>
          <button
            className="btn-close"
            onClick={() => setShowCart(false)}
          ></button>
        </div>

        <div className="offcanvas-body">
          {/* === CHỌN HÌNH THỨC === */}
          <div className="mb-3">
            <label className="fw-bold mb-2">Hình thức:</label>
            <div className="d-flex gap-4 align-items-center">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="mode"
                  id="radioBorrow"
                  checked={mode === "borrow"}
                  onChange={() => setMode("borrow")}
                />
                <label className="form-check-label" htmlFor="radioBorrow">
                  Mượn sách
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="mode"
                  id="radiosale"
                  checked={mode === "sale"}
                  onChange={() => setMode("sale")}
                />
                <label className="form-check-label" htmlFor="radiosale">
                  Mua luôn
                </label>
              </div>
            </div>
          </div>

          {/* === DANH SÁCH SÁCH TRONG GIỎ === */}
          {selectedCopies.length > 0 && (
            <div
              className="mb-3 p-2 border rounded"
              style={{ fontSize: "12px" }}
            >
              <table className="table table-sm mt-2">
                <thead>
                  <tr>
                    <th>Tên sách</th>
                    <th>ISBN</th>
                    <th>Giá</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCopies.map((item) => (
                    <tr key={item.bookCopyId}>
                      <td>{item.bookName}</td>
                      <td>{item.isbn}</td>
                      <td>
               {formatVND(new Decimal(item.finalPrice || 0).toNumber())}đ
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => removeCopy(item.bookCopyId)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* === MÃ KHUYẾN MÃI === */}
          {selectedCopies.length > 0 && (
            <div className="mt-3 p-3 bg-light border rounded">
              <div className="mb-3">
                <label className="fw-bold mb-2">Mã khuyến mãi:</label>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nhập mã..."
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      setPromoMessage(null);
                    }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleApplyPromotion}
                  >
                    Áp dụng
                  </button>
                </div>
                {promoMessage && (
                  <div
                    className="mt-1"
                    style={{
                      color: discountPercent > 0 ? "green" : "red",
                      fontSize: "14px",
                      fontWeight: 500,
                    }}
                  >
                    {promoMessage}
                  </div>
                )}
              </div>

              {/* === CHỌN PHƯƠNG THỨC THANH TOÁN === */}
              <div className="mb-3">
                <label className="fw-bold mb-2">Phương thức thanh toán:</label>
                <div className="d-flex gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="paymentMethod"
                      id="radioCash"
                      checked={paymentMethod === "cash"}
                      onChange={() => setPaymentMethod("cash")}
                    />
                    <label className="form-check-label" htmlFor="radioCash">
                      Tiền mặt
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="paymentMethod"
                      id="radioVnpay"
                      checked={paymentMethod === "vnpay"}
                      onChange={() => setPaymentMethod("vnpay")}
                    />
                    <label className="form-check-label" htmlFor="radioVnpay">
                      VNPay
                    </label>
                  </div>
                </div>
              </div>

              {/* === TỔNG TIỀN === */}
              {mode === "borrow" && (
                <>
                  <div className="d-flex justify-content-between">
                    <strong>Tiền cọc:</strong>
                    <span className="fw-bold">
{formatVND(totalDeposit.toNumber())}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mt-1">
                    <strong>Tiền thuê ({selectedCopies.length} cuốn):</strong>
<span>{formatVND(rentFee.toNumber())}</span>
                  </div>
                  {discountPercent > 0 && (
                    <>
                      <hr />
                      <div className="d-flex justify-content-between">
                        <strong>Giảm giá ({discountPercent}%):</strong>
                        <span className="text-success fw-bold">
                          -{discountAmount.toFixed(0).toLocaleString("vi-VN")} đ
                        </span>
                      </div>
                    </>
                  )}
                  <hr />
                  <div className="d-flex justify-content-between fs-5 fw-bold text-danger">
                    <span>Tổng phải trả:</span>
                    <span>
{formatVND(totalAfterDiscount.toNumber())}
                    </span>
                  </div>
                </>
              )}

              {mode === "sale" && (
                <>
                  <div className="d-flex justify-content-between">
                    <strong>Tạm tính:</strong>
                    <span>
                      {totalDeposit.toFixed(0).toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="d-flex justify-content-between mt-1">
                      <strong>Giảm giá ({discountPercent}%):</strong>
                      <span className="text-success fw-bold">
                        -{discountAmount.toFixed(0).toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                  )}
                  <hr />
                  <div className="d-flex justify-content-between fs-5 fw-bold text-danger">
                    <span>Tổng phải trả:</span>
                    <span>
                      {totalAfterDiscount.toFixed(0).toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                </>
              )}

              <button
                className="btn btn-success w-100 mt-3"
                onClick={handleSubmit}
                disabled={selectedCopies.length === 0}
              >
                {paymentMethod === "vnpay" ? "Thanh toán VNPay" : "Xác nhận"}
              </button>
            </div>
          )}
        </div>
      </div>

      <InvoiceModal
        show={showInvoice}
        onClose={closeInvoiceAndReset}
        data={invoiceData}
      />
    </div>
  );
}

export default OfflineBookSelect;