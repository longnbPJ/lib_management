import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../api/AuthProvider";
import { Form, Spinner, Button } from "react-bootstrap";
import { showError, showSuccess, showWarning } from "../../components/Alert";
import { useLocation, useNavigate } from "react-router-dom";
import Footer from "../../components/Footer";
import HeaderHome from "../../components/HederHome";
import api from "../../api/axios";

// =================== GHN CONFIG ===================
// ==================================================

function Checkout() {
  const { account } = useContext(AuthContext);
  const { state } = useLocation();
  const navigate = useNavigate();
  const selectedKeys = state?.selectedItems || [];
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [agreeRules, setAgreeRules] = useState(false);

  const [cartItems, setCartItems] = useState([]);
  const [setting, setSetting] = useState(null);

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

  // ================================
  // SAFE DATE COMPUTATION
  // ================================
  const returnDate = React.useMemo(() => {
    if (!borrowDate) return null;
    const d = new Date(borrowDate);
    d.setDate(borrowDate.getDate() + (setting?.basePeriodDays || 7) + 5);
    return d;
  }, [borrowDate, setting]);

  const returnDeadline = React.useMemo(() => {
    if (!returnDate) return null;
    const d = new Date(returnDate);
    d.setDate(returnDate.getDate() + (setting?.returnDeadline || 0));
    return d;
  }, [returnDate, setting]);

  // Format dd/MM/yyyy — chống null
  const formatDate = (d) => {
    if (!d) return "";
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${d.getFullYear()}`;
  };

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
  // Đặt trong file Checkout.jsx – cùng chỗ với các state hiện tại

  const [openPromo, setOpenPromo] = useState(false);

  const handleSelectPromotion = (promotion) => {
    setSelectedPromotion(promotion);
    setOpenPromo(false);
  };

  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const fetchPromotions = async () => {
    try {
      const res = await api.get("/promotions/active/borrow");
      setPromotions(res.data.result);
    } catch (err) {
      showError("Không tải được mã khuyến mãi!");
    }
  };

  // PAYMENT
  const [paymentMethod, setPaymentMethod] = useState("");

  // ============================
  // Load settings + cart items
  // ============================
  useEffect(() => {
    if (!selectedKeys.length) {
      showError("Bạn chưa chọn sản phẩm nào!");
      navigate("/");
      return;
    }
    fetchSetting();
    fetchPromotions();
    loadCart();
  }, []);

  const fetchSetting = async () => {
    try {
      const res = await api.get("/settings/latest");
      setSetting(res.data.result);
    } catch (err) {
      showError("Không tải được cấu hình hệ thống!");
    }
  };
  console.log("setting", setting);

  const loadCart = async () => {
    try {
      const res = await api.get(`/cart/${account.accountId}`);

      const raw = res.data.result.items || [];
      console.log("raw", raw);

      const filtered = raw.filter((item) =>
        selectedKeys.includes(`${item.bookId}-${item.condition}`)
      );

      // Gom nhóm nhưng vẫn giữ copyId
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
            copyIds: [], // lưu danh sách copyId ở đây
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
  console.log("CartItem", cartItems);
  const feeStartDate = new Date(returnDate);
  feeStartDate.setDate(feeStartDate.getDate() + 1);
  const toDateOnly = (d) => d.toISOString().split("T")[0];

  const submitOrder = async () => {
    if (!paymentMethod) {
      showWarning("Vui lòng chọn phương thức thanh toán!");
      return;
    }
    if (shippingFee === null || shippingFee === undefined) {
      showWarning("Vui lòng nhập địa chỉ nhận hàng!");
      return;
    }

    const payload = {
      borrowerId: account.accountId,
      createdById: account.accountId,

      note: note || "",
      promotionId: selectedPromotion?.promotionId || null,

      // ===== GHN =====
      deliveryAddress: fullAddress,
      receiverName: userInfo.fullName,
      receiverPhone: userInfo.phone,

      // Từ FE gửi lên BE -> GHN dùng luôn
      toDistrictId: Number(districtId),
      toWardCode: wardCode,      serviceId: serviceId, // FE phải lưu lại từ API available-services
      weight: 300,
      length: 20,
      width: 10,
      height: 10,

      deliveryMethod: "delivery",
      orderType: "borrow",
      paymentMethod: paymentMethod, // "cod" / "vnpay"

      borrowDate: toDateOnly(borrowDate),
      returnDeadline: toDateOnly(returnDeadline),
      feeStartDate: toDateOnly(feeStartDate),

      baseFee: setting.baseFee,
      extraFeePerDay: setting.extraFeePerDay,

      depositAmount: totalDeposit,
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
        // === COD: không thanh toán ===
        res = await api.post("/borrow/online", payload);

        // remove items from cart
        for (const item of cartItems) {
          await api.delete("/cart/removeAll", {
            data: {
              accountId: account.accountId,
              bookId: item.bookId,
              condition: item.condition,
            },
          });
        }

        showSuccess("Đặt mượn thành công!");
        navigate("/");
      }

      if (paymentMethod === "vnpay") {
        // === VNPay: tạo order + trả về link thanh toán ===
        res = await api.post("/borrow/online/with-payment", payload);

        const result = res.data;

        if (!result.paymentUrl) {
          showError("Không tạo được link thanh toán!");
          return;
        }

        showSuccess("Đang chuyển đến VNPay...");

        setTimeout(() => {
          window.location.href = result.paymentUrl;
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      showError("Không thể tạo đơn mượn sách!");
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

  // ============================
  // Address summary
  // ============================
  useEffect(() => {
    const addr = `${specificAddress ? specificAddress + ", " : ""}${wards.find((w) => w.WardCode === wardCode)?.WardName || ""
      }, ${districts.find((d) => d.DistrictID === Number(districtId))
        ?.DistrictName || ""
      }, ${provinces.find((p) => p.ProvinceID === Number(provinceId))
        ?.ProvinceName || ""
      }`;

    setFullAddress(addr);
  }, [specificAddress, wardCode, districtId, provinces, districts, wards]);

  // ============================
  // TOTAL
  // ============================
  const baseFee = setting?.baseFee || 0;
  const totalBook = cartItems.reduce(
    (sum, item) => sum + baseFee * (item.quantity || 1),
    0
  );
  // Tổng tiền cọc
  const totalDeposit = cartItems.reduce((sum, item) => {
    const depositPerEach = item.market_price * (item.condition / 100);
    return sum + depositPerEach * item.quantity;
  }, 0);
  const discount = selectedPromotion
    ? totalBook * (selectedPromotion.discountPercent / 100)
    : 0;

  const grandTotal = totalBook + totalDeposit + (shippingFee || 0) - discount;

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
          {/* LEFT SIDE */}
          <div className="col-lg-7">
            {/* USER CARD */}
            <div className="card shadow-sm border-0 mb-4">
              <div
                className="card-header text-white fw-bold py-3"
                style={{ background: "#dc3545" }}
              >
                <i className="bi bi-person-fill me-2"></i>
                Thông tin người mượn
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
                    placeholder="Nhập họ và tên"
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
                    placeholder="Nhập số điện thoại"
                  />
                </Form.Group>

                {/* NOTE */}
                <Form.Group className="mb-3">
                  <Form.Label>Ghi chú cho người giao sách</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Nhập ghi chú... (không bắt buộc)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Form.Group>
              </div>
            </div>

            {/* BORROW DATE CARD */}
            <div className="card shadow-sm border-0 mb-4">
              <div
                className="card-header py-3 fw-bold d-flex align-items-center"
                style={{
                  background: "linear-gradient(90deg, #f8f9fa, #ffffff)",
                  borderBottom: "1px solid #e9ecef",
                  fontSize: "1.05rem",
                }}
              >
                <i className="bi bi-calendar-date-fill me-2 text-primary"></i>
                Thời gian mượn sách
              </div>

              <div className="card-body p-4">
                {/* Borrow date */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="text-muted fw-semibold">
                    <i className="bi bi-clock-history me-1 text-secondary"></i>
                    Ngày mượn
                  </div>
                  <span
                    className="fw-bold px-3 py-1 rounded-pill"
                    style={{ background: "#e9f5ff", color: "#0d6efd" }}
                  >
                    {formatDate(borrowDate)}
                  </span>
                </div>

                {/* Return date */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="text-muted fw-semibold">
                    <i className="bi bi-calendar-check me-1 text-success"></i>
                    Ngày trả dự kiến
                  </div>
                  <span
                    className="fw-bold px-3 py-1 rounded-pill"
                    style={{ background: "#e8f7ee", color: "#198754" }}
                  >
                    {formatDate(returnDate)}
                  </span>
                </div>
                {/* Return date */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="text-muted fw-semibold">
                    <i className="bi bi-calendar-check me-1 text-success"></i>
                    Hạn trả sách cuối cùng
                  </div>
                  <span
                    className="fw-bold px-3 py-1 rounded-pill"
                    style={{ background: "#e8f7ee", color: "#198754" }}
                  >
                    {formatDate(returnDeadline)}
                  </span>
                </div>

                {/* Note */}
                <div
                  className="mt-3 p-3 rounded"
                  style={{
                    background: "#f8f9fa",
                    border: "1px dashed #ced4da",
                    fontSize: "0.85rem",
                  }}
                >
                  <i className="bi bi-info-circle me-2 text-secondary"></i>
                  Thời gian mượn mặc định:
                  <b> {setting?.basePeriodDays || 7} ngày</b>+ <b>5 ngày</b> bù
                  thời gian ship =<b> {setting?.basePeriodDays + 5} ngày</b>{" "}
                  tổng cộng
                </div>
              </div>
            </div>

            {/* ADDRESS GHN */}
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
                    disabled={!districtId}
                    value={wardCode}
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
              <div
                className="card-header fw-bold py-3"
                style={{ background: "#f8f9fa" }}
              >
                <i className="bi bi-book-fill me-2"></i>
                Sách đã chọn
              </div>

              <div className="card-body p-3">
                {cartItems.map((item, idx) => {
                  const deposit =
                    item.market_price * (item.condition / 100) * item.quantity;

                  return (
                    <div key={idx} className="d-flex mb-3 border-bottom pb-2">
                      <img
                        src={item.image}
                        style={{ width: 70, height: 100, objectFit: "cover" }}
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

                        <div className="d-flex justify-content-between mt-1">
                          <p className="fw-semibold text-danger">
                            {baseFee.toLocaleString()} ₫
                          </p>

                          {item.quantity > 1 && (
                            <p className="fw-semibold text-secondary small">
                              Tổng: {(baseFee * item.quantity).toLocaleString()}{" "}
                              ₫
                            </p>
                          )}
                        </div>
                        {/* Tiền cọc */}
                        <p className="text-primary small mb-1">
                          Tiền cọc: <b>{deposit.toLocaleString("vi-VN")} ₫</b>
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
                <div className="mb-3">
                  <label className="fw-semibold mb-1">
                    <i className="bi bi-ticket-detailed me-1"></i>
                    Chọn mã giảm giá
                  </label>
                  <Form.Group className="mt-3">
                    <label className="fw-semibold mb-2">Mã khuyến mãi</label>

                    <div style={{ width: "100%", position: "relative" }}>
                      {/* Ô hiển thị mã đang chọn */}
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
                          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                          transition: "0.2s ease",
                        }}
                        onClick={() => setOpenPromo(!openPromo)}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "#f7faff")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = "#fdfdfd")
                        }
                      >
                        <span style={{ color: "#333" }}>
                          {selectedPromotion
                            ? `${selectedPromotion.code} – giảm ${selectedPromotion.discountPercent}%`
                            : "Không dùng mã"}
                        </span>

                        <span style={{ fontSize: "12px", opacity: 0.6 }}>
                          {openPromo ? "▲" : "▼"}
                        </span>
                      </div>

                      {/* Dropdown list */}
                      {openPromo && (
                        <div
                          style={{
                            position: "absolute",
                            top: "110%",
                            left: 0,
                            width: "100%",
                            background: "#ffffff",
                            borderRadius: "10px",
                            border: "1px solid #e3e8f0",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                            zIndex: 100,
                            maxHeight: "260px",
                            overflowY: "auto",
                          }}
                        >
                          {/* Item: Không dùng mã */}
                          <div
                            style={{
                              padding: "12px",
                              fontSize: "15px",
                              cursor: "pointer",
                              background: "#f5f7fa",
                              color: "#495057",
                              borderBottom: "1px solid #eceef3",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background = "#eaf0f7")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "#f5f7fa")
                            }
                            onClick={() => handleSelectPromotion(null)}
                          >
                            Không dùng mã
                          </div>

                          {/* Các mã khuyến mãi */}
                          {promotions.map((p) => {
                            const selected =
                              selectedPromotion?.promotionId === p.promotionId;

                            return (
                              <div
                                key={p.promotionId}
                                style={{
                                  padding: "12px",
                                  fontSize: "15px",
                                  cursor: "pointer",
                                  borderBottom: "1px solid #f0f2f5",
                                  background: selected ? "#e8f3ff" : "#ffffff",
                                  color: selected ? "#0b63d1" : "#333",
                                  transition: "0.15s ease",
                                }}
                                onMouseEnter={(e) =>
                                (e.currentTarget.style.background = selected
                                  ? "#dceafc"
                                  : "#f7faff")
                                }
                                onMouseLeave={(e) =>
                                (e.currentTarget.style.background = selected
                                  ? "#e8f3ff"
                                  : "#ffffff")
                                }
                                onClick={() => handleSelectPromotion(p)}
                              >
                                {p.code} – giảm {p.discountPercent}%
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </Form.Group>

                  {selectedPromotion && (
                    <div className="mt-2 text-success small">
                      <i className="bi bi-check-circle-fill me-1"></i>
                      Đã chọn mã: {selectedPromotion.code} – Giảm{" "}
                      {selectedPromotion.discountPercent}%
                    </div>
                  )}
                </div>

                {/* Payment method */}
                <label
                  className="fw-semibold mb-2 d-block"
                  style={{
                    fontWeight: 600,
                    marginBottom: "8px",
                    display: "block",
                  }}
                >
                  <i
                    className="bi bi-credit-card-2-front"
                    style={{ marginRight: "6px" }}
                  ></i>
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
                      transition: "all 0.25s ease",
                      userSelect: "none",
                      backgroundColor:
                        paymentMethod === "vnpay"
                          ? "rgba(13,110,253,0.05)"
                          : "white",
                    }}
                    onMouseEnter={(e) => {
                      if (paymentMethod !== "vnpay") {
                        e.currentTarget.style.backgroundColor =
                          "rgba(13,110,253,0.05)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (paymentMethod !== "vnpay") {
                        e.currentTarget.style.backgroundColor = "white";
                      }
                    }}
                  >
                    <i
                      className="bi bi-phone"
                      style={{
                        fontSize: "32px",
                        marginBottom: "8px",
                        display: "block",
                      }}
                    ></i>
                    <span style={{ fontWeight: 600 }}>VNPay</span>
                  </div>

                  {/* COD - Thanh toán khi nhận hàng */}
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
                      transition: "all 0.25s ease",
                      userSelect: "none",
                      backgroundColor:
                        paymentMethod === "cod"
                          ? "rgba(13,110,253,0.05)"
                          : "white",
                    }}
                    onMouseEnter={(e) => {
                      if (paymentMethod !== "cod") {
                        e.currentTarget.style.backgroundColor =
                          "rgba(13,110,253,0.05)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (paymentMethod !== "cod") {
                        e.currentTarget.style.backgroundColor = "white";
                      }
                    }}
                  >
                    <i
                      className="bi bi-truck"
                      style={{
                        fontSize: "32px",
                        marginBottom: "8px",
                        display: "block",
                      }}
                    ></i>
                    <span style={{ fontWeight: 600 }}>
                      Thanh toán khi nhận hàng
                    </span>
                  </div>
                </div>

                {/* TOTAL */}
                <div className="d-flex justify-content-between mb-2">
                  <span>Tiền sách</span>
                  <b>{totalBook.toLocaleString()} ₫</b>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Tiền cọc</span>
                  <b>{totalDeposit.toLocaleString()} ₫</b>
                </div>

                {shippingFee !== null && (
                  <div className="d-flex justify-content-between mb-3">
                    <span>Phí vận chuyển</span>
                    <b>{shippingFee.toLocaleString()} ₫</b>
                  </div>
                )}

                {discount > 0 && (
                  <div className="d-flex justify-content-between text-success mb-3">
                    <span>Giảm giá</span>
                    <b>-{discount.toLocaleString("vi-VN")} ₫</b>
                  </div>
                )}

                <hr />

                <div className="d-flex justify-content-between fs-5 fw-bold text-danger">
                  <span>Tổng cộng</span>
                  <span>{grandTotal.toLocaleString()} ₫</span>
                </div>

                <Button
                  className="w-100 mt-3 fw-semibold rounded-pill py-2 shadow-sm"
                  style={{
                    backgroundColor: "#6c757d",
                    borderColor: "#6c757d",
                    fontSize: "1rem",
                  }}
                  onClick={() => navigate("/")}
                >
                  <i className="bi bi-arrow-left-circle me-2"></i>
                  Quay lại trang chủ
                </Button>

                <Button
                  className="w-100 mt-3 fw-semibold rounded-pill py-2"
                  variant="danger"
                  onClick={() => setShowRuleModal(true)}
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Xác nhận mượn sách
                </Button>
              </div>
            </div>
          </div>
        </div>
        {showRuleModal && (
          <div
            className="modal fade show"
            style={{ display: "block", background: "rgba(0,0,0,0.5)" }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Nội quy mượn sách</h5>
                  <button
                    className="btn-close"
                    onClick={() => setShowRuleModal(false)}
                  ></button>
                </div>

                <div className="modal-body" style={{ fontSize: "0.95rem" }}>
                  <p>
                    <b>1.</b> Bạn được mượn sách trong{" "}
                    <b>{setting?.basePeriodDays || 7} ngày</b>.
                  </p>
                  <p>
                    <b>2.</b> Thời gian giao sách được cộng thêm <b>5 ngày</b>.
                  </p>
                  <p>
                    <b>3.</b> Sau ngày <b>{formatDate(returnDate)}</b> sẽ tính
                    phí phát sinh.
                  </p>
                  <p>
                    <b>4.</b> Sau ngày <b>{formatDate(returnDeadline)}</b> nếu
                    không trả sách sẽ coi như bạn đã mua và chúng tôi không hoàn
                    cọc .
                  </p>
                  <p>
                    <b>5.</b> Phí hư hỏng sách sẽ trừ vào tiền cọc khi bạn trả
                    sách.
                  </p>
                  <p>
                    <b>6.</b> Bạn chỉ được hủy đơn hàng khi đơn hàng đang trong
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
                    Đồng ý & Tiến hành mượn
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

export default Checkout;
