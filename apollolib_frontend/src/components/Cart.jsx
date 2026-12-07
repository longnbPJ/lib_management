import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../api/AuthProvider";
import { Button, Spinner, Form } from "react-bootstrap";
import { showSuccess, showError, showConfirm, showWarning } from "../components/Alert";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { backendAssetUrl } from "../config/endpoints";

function Cart({ show, onClose }) {
  const { account } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const navigate = useNavigate();
  const [setting, setSetting] = useState(null);
  useEffect(() => {
    fetchSetting();
  }, []);

  const fetchSetting = async () => {
    try {
      const res = await api.get("/settings/latest");
      setSetting(res.data);
    } catch (err) {
      console.error("Không tải được setting!");
    }
  };

  // ========================
  // Hàm lấy giỏ hàng
  // ========================
  const fetchCart = async () => {
    setLoading(true);
    try {
      if (account) {
        // Người dùng đã đăng nhập => lấy từ DB
        const res = await api.get(`/cart/${account.accountId}`);
        setCart(res.data.result || { items: [] });
      } else {
        // Người dùng chưa đăng nhập => lấy từ localStorage
        const guestCart = JSON.parse(
          localStorage.getItem("guest_cart") || "[]"
        );
        setCart({
          items: guestCart.map((item) => ({
            ...item,
            quantity: item.quantity || 1,
            price: setting?.result?.baseFee,
            market_price:item.market_price
          })),
        });
      }
    } catch (err) {
      console.error("Lỗi khi tải giỏ hàng:", err);
      showError("Không thể tải giỏ hàng!");
    } finally {
      setLoading(false);
    }
  };
  // ========================
  // Xóa các item đã chọn
  // ========================
  const handleDeleteSelected = async () => {
    if (selectedItems.length === 0) return;

    const confirmed = await showConfirm(
      "Xác nhận xóa",
      `Bạn có chắc chắn muốn xóa ${selectedItems.length} sản phẩm đã chọn khỏi giỏ hàng?`
    );
    if (!confirmed) return;

    try {
      if (account) {
        // Người dùng đã đăng nhập => xóa từng item trong DB
        for (const key of selectedItems) {
          const [bookId, condition] = key.split("-");
          await api.delete("/cart/removeAll", {
            data: {
              accountId: account.accountId,
              bookId,
              condition,
            },
          });
        }
      } else {
        // Người dùng chưa đăng nhập => xóa trong localStorage
        let guestCart = JSON.parse(localStorage.getItem("guest_cart") || "[]");
        guestCart = guestCart.filter(
          (item) => !selectedItems.includes(`${item.bookId}-${item.condition}`)
        );
        localStorage.setItem("guest_cart", JSON.stringify(guestCart));
      }

      showSuccess("Đã xóa sản phẩm khỏi giỏ hàng!");
      setSelectedItems([]);
      fetchCart();
    } catch (err) {
      console.error("Lỗi khi xóa các item đã chọn:", err);
      showError("Không thể xóa các sản phẩm đã chọn!");
    }
  };

  // ========================
  // Xóa từng sách khỏi giỏ hàng
  // ========================
  const handleDelete = async (bookId, condition) => {
    const confirmed = await showConfirm(
      "Xác nhận xóa",
      "Bạn có chắc chắn muốn xóa khỏi giỏ hàng?"
    );
    if (!confirmed) return;

    try {
      if (account) {
        await api.delete("/cart/removeAll", {
          data: {
            accountId: account.accountId,
            bookId,
            condition,
          },
        });
      } else {
        const guestCart = JSON.parse(
          localStorage.getItem("guest_cart") || "[]"
        );
        const updatedCart = guestCart.filter(
          (item) => !(item.bookId === bookId && item.condition === condition)
        );
        localStorage.setItem("guest_cart", JSON.stringify(updatedCart));
      }

      showSuccess("Đã xóa sách khỏi giỏ hàng!");
      fetchCart();
    } catch (err) {
      console.error("Lỗi xóa giỏ hàng:", err);
      showError("Không thể xóa sách khỏi giỏ hàng!");
    }
  };

  // Load lại mỗi khi mở giỏ
  useEffect(() => {
    if (show) fetchCart();
  }, [account, show]);

  // Gom nhóm item trùng nhau
  const groupedItems = (() => {
    if (!cart || !cart.items) return [];
    const grouped = {};

    cart.items.forEach((item) => {
      const key = `${item.bookId}-${item.condition}`;
      if (!grouped[key]) {
        // Nếu chưa có thì thêm mới
        grouped[key] = {
          ...item,
          quantity: item.quantity || 1,
        };
      } else {
        // Nếu trùng thì cộng thêm số lượng
        grouped[key].quantity += item.quantity || 1;
      }
    });

    return Object.values(grouped);
  })();
  // Checkbox chọn
  const toggleSelectItem = (key) => {
    setSelectedItems((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectAll = () => {
    if (selectedItems.length === groupedItems.length) setSelectedItems([]);
    else
      setSelectedItems(
        groupedItems.map((item) => `${item.bookId}-${item.condition}`)
      );
  };

  const isAllSelected =
    groupedItems.length > 0 && selectedItems.length === groupedItems.length;

  // Tính tổng tiền

  const totalSelected = groupedItems
    .filter((item) =>
      selectedItems.includes(`${item.bookId}-${item.condition}`)
    )
    .reduce(
      (sum, item) => sum + setting?.result?.baseFee * (item.quantity || 1),
      0
    );

  return (
    <>
      {/* Overlay nền mờ */}
      {show && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1049 }}
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar giỏ hàng */}
      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg border-start border-danger border-3 d-flex flex-column"
        style={{
          width: "460px",
          zIndex: 1050,
          transform: show ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.4s ease",
        }}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center px-4 py-3 border-bottom bg-light">
          <h5 className="text-danger fw-bold mb-0">
            <i className="bi bi-cart3 me-2"></i>Giỏ hàng của bạn
          </h5>
          <button
            className="btn btn-sm btn-outline-danger rounded-pill px-3"
            onClick={onClose}
          >
            <i className="bi bi-x-circle me-1"></i>
          </button>
        </div>

        {/* Nội dung */}
        <div className="p-3 overflow-auto flex-grow-1">
          {loading ? (
            <div className="d-flex justify-content-center align-items-center mt-5">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : groupedItems.length === 0 ? (
            <div className="text-center text-muted mt-5">
              <i className="bi bi-bag-dash fs-1 mb-3 d-block"></i>
              <p className="fw-semibold mb-3">Giỏ hàng của bạn đang trống.</p>
              <Button
                variant="danger"
                className="rounded-pill px-4 py-2 fw-semibold shadow-sm"
                onClick={() => {
                  onClose();
                  navigate("/");
                }}
              >
                <i className="bi bi-book-half me-2"></i>Thuê sách ngay
              </Button>
            </div>
          ) : (
            <>
              {/* Chọn tất cả + Xóa tất cả */}
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                <div className="d-flex align-items-center">
                  <Form.Check
                    type="checkbox"
                    id="select-all"
                    checked={isAllSelected}
                    onChange={selectAll}
                    className="me-2"
                  />
                  <span className="fw-semibold">
                    Chọn tất cả ({groupedItems.length})
                  </span>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  className="rounded-pill px-3 py-1 fw-semibold"
                  onClick={handleDeleteSelected}
                  disabled={selectedItems.length === 0}
                  style={{
                    cursor:
                      selectedItems.length === 0 ? "not-allowed" : "pointer",
                    opacity: selectedItems.length === 0 ? 0.5 : 1,
                    transition: "opacity 0.3s ease",
                  }}
                >
                  <i className="bi bi-trash3 me-1"></i> Xóa
                </Button>
              </div>

              {/* Danh sách item */}
              {groupedItems.map((item, idx) => {
                const key = `${item.bookId}-${item.condition}`;
                const selected = selectedItems.includes(key);
                return (
                  <div
                    key={idx}
                    className={`card border-0 shadow-sm mb-3 ${
                      selected ? "border-danger border-2" : ""
                    }`}
                    style={{ borderRadius: "12px", overflow: "hidden" }}
                  >
                    <div className="d-flex align-items-start p-2">
                      <Form.Check
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSelectItem(key)}
                        className="me-2 mt-3"
                      />

                      {/* Ảnh */}
                      <div className="flex-shrink-0">
                        <img
                          src={
                            item.image?.startsWith("http")
                              ? item.image
                              : backendAssetUrl(item.image)
                          }
                          alt={item.bookName}
                          className="rounded"
                          style={{
                            width: "80px",
                            height: "110px",
                            objectFit: "cover",
                          }}
                          onClick={() => navigate(`/book/${item.bookId}`)}
                        />
                      </div>

                      {/* Thông tin */}
                      <div className="flex-grow-1 ms-3">
                        <h6 className="fw-bold text-dark mb-1">
                          {item.bookName}
                        </h6>
                        <p className="text-muted small mb-1">
                          Tình trạng: {item.condition}%
                        </p>
                        <p className="text-muted small mb-1">
                          Số lượng: {item.quantity}
                        </p>

                        <div className=" align-items-center justify-content-between mt-1">
                          {/* Gia thue */}
                          <p
                            className="fw-semibold small mb-0"
                            style={{ color: "#dc3545" }}
                          >
                            Giá thuê:{" "}
                            {(setting?.result?.baseFee || 0).toLocaleString(
                              "vi-VN"
                            )}{" "}
                            ₫
                          </p>

                          {/* Gia ban */}
                          <p
                            className="fw-semibold small mb-0"
                            style={{ color: "green" }}
                          >
                            Giá bán:{" "}
                            {(
                              (item?.market_price * item?.condition) / 100 || 0
                            ).toLocaleString("vi-VN")}{" "}
                            ₫
                          </p>

                          {item.quantity > 1 && (
                            <p className="fw-semibold text-secondary small mb-0">
                              Tổng:{" "}
                              {(
                                setting?.result?.baseFee * item.quantity
                              ).toLocaleString("vi-VN")}{" "}
                              ₫
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Nút xóa */}
                      <div className="d-flex align-items-start ms-2">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="rounded-circle"
                          onClick={() =>
                            handleDelete(item.bookId, item.condition)
                          }
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer tổng cộng */}
        {groupedItems.length > 0 && (
          <div className="border-top p-3 bg-light">
            <div className="d-flex justify-content-between align-items-center">
            </div>
            <div className="d-flex gap-3 mt-3">
              {/* Nút MƯỢN SÁCH */}
              <Button
                variant="danger"
                className="flex-fill fw-semibold rounded-pill py-2"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  if (!account) {
                    showWarning("Bạn cần đăng nhập để thực hiện chức năng này!");
                    onClose();
                    return navigate("/login");
                  }
                  onClose();
                  navigate("/checkout", { state: { selectedItems } });
                }}
              >
                <i className="bi bi-book-half me-2"></i>Mượn sách
              </Button>

              {/* Nút MUA SÁCH */}
              <Button
                variant="warning"
                className="flex-fill fw-semibold rounded-pill py-2 text-dark"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  if (!account) {
                    showWarning("Bạn cần đăng nhập trước khi mua sách!");
                    onClose();
                    return navigate("/login");
                  }
                  onClose();
                  navigate("/buybook", { state: { selectedItems } });
                }}
              >
                <i className="bi bi-bag-check me-2"></i>Mua sách
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Cart;
