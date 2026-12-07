import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import {
  FaEye,
  FaEyeSlash,
  FaLock,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaHome,
  FaUserTag,
} from "react-icons/fa";

function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    userName: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    if (form.password !== form.confirmPassword) {
      setErrors({ confirmPassword: "Mật khẩu xác nhận không khớp!" });
      setLoading(false);
      return;
    }

    try {
      const res = await api.post("/auth/register", form);
      const data = res.data;
      if (data.code === 1000) {
        setSuccess(true);
      } else {
        setErrors({ general: data.message || "Đăng ký thất bại!" });
      }
    } catch (err) {
      const data = err.response?.data;
      setErrors(
        data?.result && typeof data.result === "object"
          ? data.result
          : { general: data?.message || "Có lỗi xảy ra!" }
      );
    } finally {
      setLoading(false);
    }
  };

  // Modal thành công
  if (success) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #fff 0%, #ffe5e5 40%, #f8d7da 100%)",
          backgroundAttachment: "fixed",
        }}
      >
        <div
          className="card shadow border-0 p-4"
          style={{
            width: "450px",
            borderRadius: "15px",
            animation: "fadeIn 0.5s ease",
          }}
        >
          <div className="text-center">
            <i
              className="bi bi-check-circle-fill text-success mb-3"
              style={{ fontSize: "4rem" }}
            ></i>
            <h4 className="fw-bold mb-3">Đăng ký thành công!</h4>
            <p className="text-muted mb-4">
              Chúng tôi đã gửi email xác thực đến <strong>{form.email}</strong>.
              <br />Vui lòng kiểm tra hộp thư và xác thực tài khoản để tiếp tục.
            </p>
            <button
              className="btn btn-primary rounded-pill px-4 mb-2"
              onClick={() => navigate("/login")}
            >
              Đăng nhập ngay
            </button>
            <br />
            <button
              className="btn btn-link text-muted"
              onClick={() => {
                setSuccess(false);
                setForm({
                  fullName: "",
                  email: "",
                  phone: "",
                  address: "",
                  userName: "",
                  password: "",
                  confirmPassword: "",
                });
              }}
            >
              Đăng ký tài khoản khác
            </button>
          </div>
        </div>

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div
      className="d-flex justify-content-center align-items-start"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #fff 0%, #ffe5e5 40%, #f8d7da 100%)",
        backgroundAttachment: "fixed",
        overflowY: "auto",
        padding: "40px 0",
      }}
    >
      <div
        className="card shadow border-0 p-4"
        style={{
          width: "450px",
          borderRadius: "15px",
          animation: "fadeIn 0.5s ease",
          position: "relative",
        }}
      >
        {/* Logo & tiêu đề */}
        <div className="text-center mb-3 mt-3">
          <h3 className="fw-bold text-danger mb-0">
            <i className="bi bi-book-half me-2"></i>Apollo Lib
          </h3>
          <p className="text-muted small mt-1">Tạo tài khoản của bạn</p>
        </div>

        {/* Alert */}
        {errors.general && (
          <div className="alert alert-danger py-2">{errors.general}</div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Họ và tên */}
          <div className="mb-2">
            <label className="form-label fw-semibold">
              <FaUser className="me-1" />
              Họ và tên
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              className={`form-control ${errors.fullName ? "is-invalid" : ""}`}
              placeholder="Nguyễn Văn A"
            />
            {errors.fullName && (
              <div className="invalid-feedback">{errors.fullName}</div>
            )}
          </div>

          {/* Email */}
          <div className="mb-2">
            <label className="form-label fw-semibold">
              <FaEnvelope className="me-1" />
              Email <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              name="email"
              value={form.email}
              onChange={handleChange}
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              placeholder="email@example.com"
            />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>

          {/* Số điện thoại */}
          <div className="mb-2">
            <label className="form-label fw-semibold">
              <FaPhone className="me-1" />
              Số điện thoại <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={`form-control ${errors.phone ? "is-invalid" : ""}`}
              placeholder="0901234567"
            />
            {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
          </div>

          {/* Địa chỉ */}
          <div className="mb-3">
            <label className="form-label fw-semibold">
              <FaHome className="me-1" />
              Địa chỉ
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              className={`form-control ${errors.address ? "is-invalid" : ""}`}
              placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
            />
            {errors.address && <div className="invalid-feedback">{errors.address}</div>}
          </div>

          <hr />

          {/* Tên đăng nhập */}
          <div className="mb-2">
            <label className="form-label fw-semibold">
              <FaUserTag className="me-1" />
              Tên đăng nhập <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              name="userName"
              value={form.userName}
              onChange={handleChange}
              className={`form-control ${errors.userName ? "is-invalid" : ""}`}
              placeholder="Tối thiểu 4 ký tự"
            />
            {errors.userName && <div className="invalid-feedback">{errors.userName}</div>}
          </div>

          {/* Mật khẩu */}
          <div className="mb-2">
            <label className="form-label fw-semibold">
              <FaLock className="me-1" />
              Mật khẩu <span style={{ color: "red" }}>*</span>
            </label>

            <div className="d-flex align-items-center" style={{ gap: "8px" }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                className={`form-control ${errors.password ? "is-invalid" : ""}`}
                placeholder="Ít nhất 6 ký tự, gồm chữ hoa, số, ký tự đặc biệt"
                style={{ flex: 1, height: "40px" }}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  cursor: "pointer",
                  color: "#6c757d",
                  fontSize: "1.2rem",
                  flexShrink: 0,
                }}
              >
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>

            {errors.password && (
              <div className="invalid-feedback d-block mt-1">{errors.password}</div>
            )}
          </div>

          {/* Nhập lại mật khẩu */}
          <div className="mb-3">
            <label className="form-label fw-semibold">
              <FaLock className="me-1" />
              Nhập lại mật khẩu
            </label>

            <div className="d-flex align-items-center" style={{ gap: "8px" }}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
                placeholder="Nhập lại mật khẩu"
                style={{ flex: 1, height: "40px" }}
              />
              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  cursor: "pointer",
                  color: "#6c757d",
                  fontSize: "1.2rem",
                  flexShrink: 0,
                }}
              >
                {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>

            {errors.confirmPassword && (
              <div className="invalid-feedback d-block mt-1">
                {errors.confirmPassword}
              </div>
            )}
          </div>

          {/* Hàng chứa nút quay lại & quên mật khẩu */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="btn btn-link fw-semibold p-0"
              style={{
                color: "#dc3545",
                textDecoration: "none",
                fontSize: "0.9rem",
                display: "flex",
                alignItems: "center",
                transition: "all 0.2s ease-in-out",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#b31217";
                e.currentTarget.style.transform = "translateX(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#dc3545";
                e.currentTarget.style.transform = "translateX(0)";
              }}
            >
              <i className="bi bi-arrow-left-circle me-2 fs-5"></i>
              Trang chủ
            </button>

            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="btn btn-link p-0 fw-semibold text-decoration-none"
              style={{
                color: "#6c757d",
                fontSize: "0.9rem",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#b31217")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#6c757d")}
            >
              Quên mật khẩu?
            </button>
          </div>

          {/* Nút đăng ký */}
          <button
            type="submit"
            className="btn btn-danger w-100 rounded-pill fw-semibold shadow-sm"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Đang xử lý...
              </>
            ) : (
              "Đăng ký"
            )}
          </button>
        </form>

        <div className="text-center mt-3">
          <p className="text-muted mb-0">
            Đã có tài khoản?{" "}
            <span
              onClick={() => navigate("/login")}
              className="text-danger fw-semibold"
              style={{ cursor: "pointer" }}
            >
              Đăng nhập
            </span>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default RegisterPage;