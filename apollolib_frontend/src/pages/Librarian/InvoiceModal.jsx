import React from "react";

function InvoiceModal({ show, onClose, data }) {
  if (!show || !data) return null;

  const copies = data.copies || [];
  const numCopies = copies.length;

  const depositAmount = data.depositAmount || 0;
  const baseFee = data.baseFee || 0;
  const extraFeeTotal = data.extraFeeTotal || 0;
  const totalAmount = data.totalAmount || 0;
  const discountPercent = data.discountPercent || 0;
  const promotionCode = data.promotionCode;

  const isSale = data.orderStatus === "bought";

  const subtotalFromCopies = copies.reduce(
    (sum, c) => sum + (c.finalPrice || 0),
    0
  );

  let rentFee = 0;
  let totalBeforeDiscount = 0;
  let discountAmount = 0;

  if (isSale) {
    totalBeforeDiscount = subtotalFromCopies;
    discountAmount = Math.max(0, totalBeforeDiscount - totalAmount);
  } else {
    rentFee = data.rentFee != null ? data.rentFee : baseFee * numCopies;

    totalBeforeDiscount = depositAmount + rentFee + extraFeeTotal;
    discountAmount = Math.max(0, totalBeforeDiscount - totalAmount);
  }

  const formatDateTime = (iso) => {
    if (!iso) return "Không có";
    const d = new Date(iso);
    return d.toLocaleString("vi-VN");
  };

  return (
    <div
      className="modal fade show"
      style={{ display: "block", background: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        style={{ maxWidth: "650px" }}
      >
        <div className="modal-content">
          <div className="modal-header" style={{ padding: "0.25rem 0.75rem" }}>
            <h5 className="modal-title">Hóa đơn mượn/mua sách</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div
            className="modal-body"
            style={{ paddingTop: "0.5rem", paddingBottom: "0.5rem" }}
          >
            {/* THONG TIN DON + KHACH HANG */}
            <div className="mb-1">
              <strong>Mã đơn:</strong> #{data.orderId}
            </div>

            <div className="mb-2">
              <strong>Khách hàng:</strong>{" "}
              {data.borrowerName || "khách vãng lai"}
              <div className="text-muted small">
                {(data.borrowerEmail || "Không có email") +
                  " · " +
                  (data.borrowerPhone || "Không có số điện thoại")}
              </div>
            </div>

            {!isSale && (
              <div className="mb-2 p-2 bg-light rounded small">
                <div>
                  <strong>Ngày mượn:</strong> {formatDateTime(data.borrowDate)}
                </div>
                <div>
                  <strong>Ngày phải trả:</strong>{" "}
                  {formatDateTime(data.feeStartDate)}
                  <span className="text-muted fst-italic ms-2">
                    Phí trả muộn:{" "}
                    {(data.extraFeePerDay || 0).toLocaleString("vi-VN")} vnđ /
                    ngày.
                  </span>
                </div>

                <div>
                  <strong>Hạn cuối cùng:</strong>{" "}
                  {formatDateTime(data.returnDeadline)}
                </div>

                <div className="mt-1 text-muted fst-italic">
                  Nếu không trả sách trước hạn cuối cùng, hệ thống sẽ tính là mua sách và
                  tiền cọc sẽ không được hoàn lại.
                </div>
              </div>
            )}

            <hr
              style={{
                margin: "0.25rem 0",
                borderTop: "1px solid #ccc",
              }}
            />

            <table className="table table-bordered mb-2">
              <thead>
                <tr>
                  <th>Tên sách</th>
                  <th>ISBN</th>
                  <th>Giá</th>
                </tr>
              </thead>
              <tbody>
                {copies.map((c, i) => (
                  <tr key={i}>
                    <td>{c.bookName}</td>
                    <td>{c.isbn}</td>
                    <td>{(c.finalPrice || 0).toLocaleString("vi-VN")} d</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <hr
              style={{
                margin: "0.25rem 0",
                borderTop: "1px solid #ccc",
              }}
            />
            {isSale ? (
              <>
                <div className="d-flex justify-content-between">
                  <strong>Tam tinh:</strong>
                  <span>{subtotalFromCopies.toLocaleString("vi-VN")} d</span>
                </div>

                {discountAmount > 0 && (
                  <div className="d-flex justify-content-between mt-2 text-success">
                    <strong>
                      Giam{" "}
                      {promotionCode
                        ? `(${promotionCode} - ${discountPercent}%)`
                        : `(${discountPercent}%)`}
                      :
                    </strong>
                    <span>-{discountAmount.toLocaleString("vi-VN")} d</span>
                  </div>
                )}

                <hr
                  style={{
                    margin: "0.25rem 0",
                    borderTop: "1px solid #ccc",
                  }}
                />

                <div className="d-flex justify-content-between fs-4 fw-bold text-danger">
                  <span>Tổng cộng:</span>
                  <span>{totalAmount.toLocaleString("vi-VN")} d</span>
                </div>
              </>
            ) : (
              <>
                <div className="d-flex justify-content-between">
                  <strong>Tiền cọc:</strong>
                  <span>{depositAmount.toLocaleString("vi-VN")} d</span>
                </div>

                <div className="d-flex justify-content-between mt-2">
                  <strong>
                    Tiền mượn ({numCopies} quyển) x
                    {baseFee
                      ? ` (baseFee: ${baseFee.toLocaleString("vi-VN")} d)`
                      : ""}
                    :
                  </strong>
                  <span>+{rentFee.toLocaleString("vi-VN")} đ</span>
                </div>

                {extraFeeTotal > 0 && (
                  <div className="d-flex justify-content-between mt-2">
                    <strong>Phí phụ trội:</strong>
                    <span>{extraFeeTotal.toLocaleString("vi-VN")} d</span>
                  </div>
                )}

                {discountAmount > 0 && (
                  <div className="d-flex justify-content-between mt-2 text-success">
                    <strong>
                      Giam{" "}
                      {promotionCode
                        ? `(${promotionCode} - ${discountPercent}%)`
                        : `(${discountPercent}%)`}
                      :
                    </strong>
                    <span>-{discountAmount.toLocaleString("vi-VN")} d</span>
                  </div>
                )}

                <hr
                  style={{
                    margin: "0.25rem 0",
                    borderTop: "1px solid #ccc",
                  }}
                />

                <div className="d-flex justify-content-between fs-4 fw-bold text-danger">
                  <span>Tong cong:</span>
                  <span>{totalAmount.toLocaleString("vi-VN")} d</span>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-primary" onClick={onClose}>
In hóa đơn            </button>
            <button className="btn btn-secondary" onClick={onClose}>
Đóng            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InvoiceModal;
