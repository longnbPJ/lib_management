import React, { useEffect, useState, useContext } from "react";
import api from "../../api/axios";
import { AuthContext } from "../../api/AuthProvider";
import { Form, Button } from "react-bootstrap";
import { showError, showSuccess, showWarning } from "../../components/Alert";
import { useLocation, useNavigate } from "react-router-dom";
import Footer from "../../components/Footer";
import HeaderHome from "../../components/HederHome";

// =================== GHN CONFIG ===================
// ==================================================

function CheckoutBuyBook() {
  const { account } = useContext(AuthContext);
  const { state } = useLocation();
  const navigate = useNavigate();
  const selectedKeys = state?.selectedItems || [];

  const [showRuleModal, setShowRuleModal] = useState(false);
  const [agreeRules, setAgreeRules] = useState(false);

  const [cartItems, setCartItems] = useState([]);

  // GHN STATES
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  const [provinceId, setProvinceId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [wardCode, setWardCode] = useState("");
  const [specificAddress, setSpecificAddress] = useState("");
  const [serviceId, setServiceId] = useState(null);
  const [fullAddress, setFullAddress] = useState("");
  const [shippingFee, setShippingFee] = useState(null);
  const [loadingFee, setLoadingFee] = useState(false);

  const [note, setNote] = useState();
  const [userInfo, setUserInfo] = useState({
    fullName: account?.fullName || "",
    phone: account?.phone || "",
  });
  useEffect(() => {
    if (account) {
      setUserInfo({
        fullName: account.fullName || "",
        phone: account.phone || "",
      });
    }
  }, [account]);
  const [promotions, setPromotions] = useState([]);
  const [openPromo, setOpenPromo] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState(null);

  const handleSelectPromotion = (promotion) => {
    setSelectedPromotion(promotion);
    setOpenPromo(false);
  };

  // PAYMENT
  const [paymentMethod, setPaymentMethod] = useState("");

  useEffect(() => {
    if (!selectedKeys.length) {
      showError("Bạn chưa chọn sản phẩm nào!");
      navigate("/");
      return;
    }
    fetchPromotions();
    loadCart();
  }, []);

  const fetchPromotions = async () => {
    try {
      const res = await api.get("/promotions/active/buy");
      setPromotions(res.data.result);
    } catch (err) {
      showError("Không tải được mã khuyến mãi!");
    }
  };

  const loadCart = async () => {
    try {
      const res = await api.get(`/cart/${account.accountId}`);

      const raw = res.data.result.items || [];

      const filtered = raw.filter((item) =>
        selectedKeys.includes(`${item.bookId}-${item.condition}`)
      );

      const grouped = {};

      filtered.forEach((item) => {
        const key = `${item.bookId}-${item.condition}`;

        if (!grouped[key]) {
          grouped[key] = {
            bookId: item.bookId,
            bookName: item.bookName,
            image: item.image,
            market_price: item.market_price,
            condition: item.condition,
            quantity: 0,
            copyIds: [],
          };
        }

        grouped[key].quantity += 1;
        grouped[key].copyIds.push(item.copyId);
      });

      setCartItems(Object.values(grouped));
    } catch {
      showError("Không thể tải dữ liệu giỏ hàng!");
    }
  };

  // GHN requests go through the backend so the shipping token stays server-side.
  useEffect(() => {
    loadProvinces();
  }, []);

  const loadProvinces = async () => {
    try {
      const res = await api.get('/ghn/provinces');
      setProvinces(res.data);
    } catch (e) {
      console.error('Lỗi load tỉnh:', e);
    }
  };

  const loadDistricts = async (selectedProvinceId) => {
    if (!selectedProvinceId) return;
    setDistricts([]);
    setWards([]);
    try {
      const res = await api.get('/ghn/districts', {
        params: { provinceId: selectedProvinceId },
      });
      setDistricts(res.data);
    } catch (e) {
      console.error('Lỗi load quận/huyện:', e);
    }
  };

  const loadWards = async (selectedDistrictId) => {
    if (!selectedDistrictId) return;
    setWards([]);
    try {
      const res = await api.get('/ghn/wards', {
        params: { districtId: selectedDistrictId },
      });
      setWards(res.data);
    } catch (e) {
      console.error('Lỗi load phường/xã:', e);
    }
  };

  useEffect(() => {
    if (!provinceId) return;
    loadDistricts(provinceId);
    setDistrictId('');
    setWardCode('');
  }, [provinceId]);

  useEffect(() => {
    if (!districtId) return;
    loadWards(districtId);
    setWardCode('');
  }, [districtId]);

  useEffect(() => {
    if (districtId && wardCode) calculateFee();
  }, [districtId, wardCode]);

  const calculateFee = async () => {
    try {
      setLoadingFee(true);
      const res = await api.post('/ghn/quote', {
        districtId: Number(districtId),
        wardCode,
      });
      setServiceId(res.data.serviceId);
      setShippingFee(res.data.total);
    } catch (e) {
      showError('Không thể tính phí vận chuyển!');
      setServiceId(null);
      setShippingFee(null);
    } finally {
      setLoadingFee(false);
    }
  };

  // Borrow date = today
  const [borrowDate, setBorrowDate] = useState(null);

  useEffect(() => {
    fetchRealBorrowDate();
  }, []);

  const fetchRealBorrowDate = async () => {
    try {
      const res = await api.get("/time/today");
      setBorrowDate(new Date(res.data)); // "2025-11-27"
    } catch (err) {
      console.error("Không lấy được giờ thực từ server:", err);
      setBorrowDate(new Date()); // fallback
    }
  };
  // ============================
  // Address summary
  // ============================
  useEffect(() => {
    const addr = `${specificAddress ? specificAddress + ", " : ""}${
      wards.find((w) => w.WardCode === wardCode)?.WardName || ""
    }, ${
      districts.find((d) => d.DistrictID === Number(districtId))
        ?.DistrictName || ""
    }, ${
      provinces.find((p) => p.ProvinceID === Number(provinceId))
        ?.ProvinceName || ""
    }`;

    setFullAddress(addr);
  }, [specificAddress, wardCode, districtId, provinces, districts, wards]);

  // ============================
  // TOTAL BUY PRICE
  // ============================
  const totalBook = cartItems.reduce((sum, item) => {
    const price = item.market_price * (item.condition / 100);
    return sum + price * item.quantity;
  }, 0);

  const discount = selectedPromotion
    ? totalBook * (selectedPromotion.discountPercent / 100)
    : 0;

  const grandTotal = totalBook + (shippingFee || 0) - discount;

  // ============================
  // SUBMIT ORDER
  // ============================
  const submitOrder = async () => {
    if (!paymentMethod) {
      showWarning("Vui lòng chọn phương thức thanh toán!");
      return;
    }
    if (!shippingFee && shippingFee !== 0) {
      showWarning("Vui lòng nhập địa chỉ nhận hàng!");
      return;
    }

    const payload = {
      buyerId: account.accountId,
      createdById: account.accountId,
      note: note || "",
      promotionId: selectedPromotion?.promotionId || null,

      deliveryAddress: fullAddress,
      receiverName: userInfo.fullName,
      receiverPhone: userInfo.phone,

      toDistrictId: Number(districtId),
      toWardCode: wardCode,      serviceId: serviceId,

      weight: 300,
      length: 20,
      width: 10,
      height: 10,

      deliveryMethod: "delivery",
      orderType: "buy",
      paymentMethod: paymentMethod,
      borrowDate: borrowDate,
      shippingFee: shippingFee,
      totalAmount: grandTotal,

      items: cartItems.flatMap((item) =>
        item.copyIds.map((cid) => ({
          copyId: cid,
          quantity: 1,
          condition: item.condition / 100,
          priceAtTime: item.market_price * (item.condition / 100),
        }))
      ),
    };

    try {
      let res;

      if (paymentMethod === "cod") {
        res = await api.post("/online-buy/cod", payload);

        for (const item of cartItems) {
          await api.delete("/cart/removeAll", {
            data: {
              accountId: account.accountId,
              bookId: item.bookId,
              condition: item.condition,
            },
          });
        }

        showSuccess("Đặt mua thành công!");
        navigate("/");
      }

      if (paymentMethod === "vnpay") {
        res = await api.post("/online-buy/vnpay", payload);

        if (!res.data.paymentUrl) {
          showError("Không tạo được link thanh toán!");
          return;
        }

        showSuccess("Đang chuyển đến VNPay...");
        setTimeout(() => {
          window.location.href = res.data.paymentUrl;
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      showError("Không thể tạo đơn mua sách!");
    }
  };

  // ============================
  // UI
  // ============================
  return (
    <main>
      <HeaderHome />
      <div
        className="container"
        style={{ marginTop: "90px", marginBottom: "40px" }}
      >
        <div className="row g-4">
          {/* LEFT */}
          <div className="col-lg-7">
            {/* USER INFO */}
            <div className="card shadow-sm border-0 mb-4">
              <div
                className="card-header text-white fw-bold py-3"
                style={{ background: "#dc3545" }}
              >
                <i className="bi bi-person-fill me-2"></i>
                Thông tin người mua
              </div>

              <div className="card-body p-4">
                {/* Full Name */}
                <Form.Group className="mb-3">
                  <Form.Label>Họ và tên</Form.Label>
                  <Form.Control
                    type="text"
                    value={userInfo.fullName}
                    onChange={(e) =>
                      setUserInfo({ ...userInfo, fullName: e.target.value })
                    }
                  />
                </Form.Group>

                {/* Phone */}
                <Form.Group className="mb-3">
                  <Form.Label>Số điện thoại</Form.Label>
                  <Form.Control
                    type="text"
                    value={userInfo.phone}
                    onChange={(e) =>
                      setUserInfo({ ...userInfo, phone: e.target.value })
                    }
                  />
                </Form.Group>

                {/* NOTE */}
                <Form.Group className="mb-3">
                  <Form.Label>Ghi chú cho người giao sách</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Form.Group>
              </div>
            </div>

            {/* ADDRESS */}
            <div className="card shadow-sm border-0 mb-4">
              <div
                className="card-header fw-bold py-3"
                style={{ background: "#f8f9fa" }}
              >
                <i className="bi bi-geo-alt-fill me-2"></i>
                Chọn địa chỉ nhận sách
              </div>

              <div className="card-body p-4">
                {/* Province */}
                <Form.Group className="mb-3">
                  <Form.Label>Tỉnh / Thành phố</Form.Label>
                  <Form.Select
                    value={provinceId}
                    onChange={(e) => setProvinceId(e.target.value)}
                  >
                    <option value="">Chọn tỉnh/thành</option>
                    {provinces.map((p) => (
                      <option key={p.ProvinceID} value={p.ProvinceID}>
                        {p.ProvinceName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {/* District */}
                <Form.Group className="mb-3">
                  <Form.Label>Quận / Huyện</Form.Label>
                  <Form.Select
                    value={districtId}
                    disabled={!provinceId}
                    onChange={(e) => setDistrictId(e.target.value)}
                  >
                    <option value="">Chọn quận/huyện</option>
                    {districts.map((d) => (
                      <option key={d.DistrictID} value={d.DistrictID}>
                        {d.DistrictName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {/* Ward */}
                <Form.Group className="mb-3">
                  <Form.Label>Phường / Xã</Form.Label>
                  <Form.Select
                    value={wardCode}
                    disabled={!districtId}
                    onChange={(e) => setWardCode(e.target.value)}
                  >
                    <option value="">Chọn phường/xã</option>
                    {wards.map((w) => (
                      <option key={w.WardCode} value={w.WardCode}>
                        {w.WardName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {/* Address detail */}
                <Form.Group>
                  <Form.Label>Địa chỉ cụ thể</Form.Label>
                  <Form.Control
                    placeholder="Số nhà, tên đường..."
                    value={specificAddress}
                    onChange={(e) => setSpecificAddress(e.target.value)}
                  />
                </Form.Group>

                <div className="alert alert-info mt-3">
                  <b>Địa chỉ:</b> {fullAddress || "Chưa có thông tin"}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="col-lg-5">
            {/* BOOK LIST */}
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header fw-bold py-3">
                <i className="bi bi-book-fill me-2"></i>
                Sách đã chọn
              </div>

              <div className="card-body p-3">
                {cartItems.map((item, idx) => {
                  const price =
                    item.market_price * (item.condition / 100) * item.quantity;

                  return (
                    <div key={idx} className="d-flex mb-3 border-bottom pb-2">
                      <img
                        src={item.image}
                        style={{
                          width: 70,
                          height: 100,
                          objectFit: "cover",
                        }}
                        className="rounded"
                      />

                      <div className="ms-3 flex-grow-1">
                        <h6 className="fw-bold">{item.bookName}</h6>

                        <p className="text-muted small mb-1">
                          Tình trạng: {item.condition}%
                        </p>

                        <p className="text-muted small mb-1">
                          Số lượng: {item.quantity}
                        </p>

                        <p className="fw-semibold text-danger">
                          {(
                            item.market_price *
                            (item.condition / 100)
                          ).toLocaleString()}{" "}
                          ₫ / cuốn
                        </p>

                        <p className="fw-semibold small">
                          Tổng: {price.toLocaleString()} ₫
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PAYMENT + TOTAL */}
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                {/* PROMOTION */}
                <div className="mb-3">
                  <label className="fw-semibold mb-1">
                    <i className="bi bi-ticket-detailed me-1"></i>
                    Chọn mã giảm giá
                  </label>

                  <Form.Group className="mt-3">
                    <label className="fw-semibold mb-2">Mã khuyến mãi</label>

                    <div style={{ width: "100%", position: "relative" }}>
                      <div
                        style={{
                          padding: "12px",
                          borderRadius: "10px",
                          border: "1px solid #d8dde6",
                          background: "#fdfdfd",
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                        onClick={() => setOpenPromo(!openPromo)}
                      >
                        <span>
                          {selectedPromotion
                            ? `${selectedPromotion.code} – ${selectedPromotion.discountPercent}%`
                            : "Không dùng mã"}
                        </span>

                        <span style={{ fontSize: "12px", opacity: 0.6 }}>
                          {openPromo ? "▲" : "▼"}
                        </span>
                      </div>

                      {openPromo && (
                        <div
                          style={{
                            position: "absolute",
                            top: "110%",
                            left: 0,
                            width: "100%",
                            background: "#fff",
                            borderRadius: "10px",
                            border: "1px solid #e3e8f0",
                            maxHeight: "260px",
                            overflowY: "auto",
                            zIndex: 100,
                          }}
                        >
                          <div
                            style={{
                              padding: "12px",
                              cursor: "pointer",
                              background: "#f5f7fa",
                            }}
                            onClick={() => handleSelectPromotion(null)}
                          >
                            Không dùng mã
                          </div>

                          {promotions.map((p) => (
                            <div
                              key={p.promotionId}
                              style={{
                                padding: "12px",
                                cursor: "pointer",
                                borderBottom: "1px solid #eee",
                              }}
                              onClick={() => handleSelectPromotion(p)}
                            >
                              {p.code} – {p.discountPercent}%
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </Form.Group>

                  {selectedPromotion && (
                    <div className="mt-2 text-success small">
                      <i className="bi bi-check-circle-fill me-1"></i>
                      Đã chọn mã: {selectedPromotion.code}
                    </div>
                  )}
                </div>

                {/* PAYMENT */}
                <label className="fw-semibold mb-2 d-block">
                  <i className="bi bi-credit-card-2-front me-1"></i>
                  Phương thức thanh toán
                </label>

                <div style={{ display: "flex", gap: "16px" }}>
                  {/* VNPay */}
                  <div
                    onClick={() => setPaymentMethod("vnpay")}
                    style={{
                      flex: 1,
                      padding: "16px",
                      border:
                        paymentMethod === "vnpay"
                          ? "2px solid #0d6efd"
                          : "2px solid #ccc",
                      borderRadius: "12px",
                      textAlign: "center",
                      cursor: "pointer",
                    }}
                  >
                    <i
                      className="bi bi-phone"
                      style={{ fontSize: "32px", display: "block" }}
                    ></i>
                    VNPay
                  </div>

                  {/* COD */}
                  <div
                    onClick={() => setPaymentMethod("cod")}
                    style={{
                      flex: 1,
                      padding: "16px",
                      border:
                        paymentMethod === "cod"
                          ? "2px solid #0d6efd"
                          : "2px solid #ccc",
                      borderRadius: "12px",
                      textAlign: "center",
                      cursor: "pointer",
                    }}
                  >
                    <i
                      className="bi bi-truck"
                      style={{ fontSize: "32px", display: "block" }}
                    ></i>
                    Thanh toán khi nhận hàng
                  </div>
                </div>

                {/* TOTAL */}
                <div className="d-flex justify-content-between mb-2 mt-3">
                  <span>Tiền sách</span>
                  <b>{totalBook.toLocaleString()} ₫</b>
                </div>

                {shippingFee !== null && (
                  <div className="d-flex justify-content-between mb-2">
                    <span>Phí vận chuyển</span>
                    <b>{shippingFee.toLocaleString()} ₫</b>
                  </div>
                )}

                {discount > 0 && (
                  <div className="d-flex justify-content-between text-success mb-2">
                    <span>Giảm giá</span>
                    <b>-{discount.toLocaleString()} ₫</b>
                  </div>
                )}

                <hr />

                <div className="d-flex justify-content-between fs-5 fw-bold text-danger">
                  <span>Tổng cộng</span>
                  <span>{grandTotal.toLocaleString()} ₫</span>
                </div>

                <Button
                  className="w-100 mt-3"
                  style={{ backgroundColor: "#6c757d", borderColor: "#6c757d" }}
                  onClick={() => navigate("/")}
                >
                  Quay lại trang chủ
                </Button>

                <Button
                  className="w-100 mt-3 fw-semibold py-2"
                  variant="danger"
                  onClick={() => setShowRuleModal(true)}
                >
                  Xác nhận mua sách
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* MODAL RULES */}
        {showRuleModal && (
          <div
            className="modal fade show"
            style={{ display: "block", background: "rgba(0,0,0,0.5)" }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Nội quy mua sách</h5>
                  <button
                    className="btn-close"
                    onClick={() => setShowRuleModal(false)}
                  ></button>
                </div>

                <div className="modal-body" style={{ fontSize: "0.95rem" }}>
                  <p>
                    <b>1.</b> Sách cũ sẽ có tình trạng đúng như thông tin hiển
                    thị.
                  </p>
                  <p>
                    <b>2.</b> Sách mua rồi không hoàn trả.
                  </p>
                  <p>
                    <b>3.</b> Vui lòng quay video khi mở kiện hàng.
                  </p>
                  <p>
                    <b>4.</b> Nếu sách bị hư hỏng do vận chuyển, hãy liên hệ hỗ
                    trợ ngay.
                  </p>
                  <p>
                    <b>5.</b> Bạn chỉ được hủy đơn hàng khi đơn hàng đang trong
                    trại thái chờ xử lý.
                  </p>

                  <div className="form-check mt-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="agreeRules"
                      checked={agreeRules}
                      onChange={(e) => setAgreeRules(e.target.checked)}
                    />
                    <label htmlFor="agreeRules" className="form-check-label">
                      Tôi đã đọc và đồng ý với nội quy
                    </label>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowRuleModal(false)}
                  >
                    Hủy
                  </button>

                  <button
                    className="btn btn-danger"
                    disabled={!agreeRules}
                    onClick={() => {
                      setShowRuleModal(false);
                      submitOrder();
                    }}
                  >
                    Đồng ý & Tiến hành mua
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}

export default CheckoutBuyBook;
