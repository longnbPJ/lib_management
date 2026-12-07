import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/axios";
import { AuthContext } from "../../api/AuthProvider";
import { showSuccess } from "../../components/Alert";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ userName: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.body.style.overflow = "hidden";
    document.body.style.height = "100vh";
    document.documentElement.style.height = "100vh";

    return () => {
      document.body.style.overflow = "auto";
      document.body.style.height = "auto";
      document.documentElement.style.height = "auto";
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const res = await api.post("/auth/login", form);

      // Sửa: truyền toàn bộ res.data vào login
      login(res.data); // AuthProvider sẽ lấy res.data.result.token, account, refreshToken

      const account = res.data.result.account;

      showSuccess(
        `Chào mừng trở lại, ${account.fullName || account.userName}!`
      );

      const role = account.role?.roleName?.toLowerCase();
      if (role === "admin") navigate("/admin/accounts");
      else if (role === "librarian") navigate("/librarian/books");
      else navigate("/");

    } catch (err) {
      const data = err.response?.data;
      if (data?.result) {
        // data.result chứa lỗi từng trường
        setErrors(data.result);
      } else {
        setErrors({ general: data?.message || "Có lỗi xảy ra, vui lòng thử lại!" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{
        height: "100vh",
        overflow: "hidden",
        background:
          "linear-gradient(135deg, #fff 0%, #ffe5e5 40%, #f8d7da 100%)",
      }}
    >
      <div
        className="card shadow border-0 p-4"
        style={{
          width: "400px",
          borderRadius: "15px",
          position: "relative",
        }}
      >
        <div className="text-center mb-4 mt-2">
          <h3 className="fw-bold text-danger mb-0">
            <i className="bi bi-book-half me-2"></i>Apollo Lib
          </h3>
          <p className="text-muted small mt-1">Đăng nhập để tiếp tục</p>
        </div>

        {errors.general && (
          <div className="alert alert-danger py-2">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">
              Tên đăng nhập / Email
            </label>
            <input
              type="text"
              name="userName"
              value={form.userName}
              onChange={handleChange}
              className={`form-control ${errors.userName ? "is-invalid" : ""}`}
              placeholder="Nhập tên đăng nhập hoặc email"
              autoFocus
            />
            {errors.userName && (
              <div className="invalid-feedback">{errors.userName}</div>
            )}
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">Mật khẩu</label>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                className={`form-control ${errors.password ? "is-invalid" : ""}`}
                placeholder="Nhập mật khẩu"
                style={{ flex: 1 }}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  cursor: "pointer",
                  color: "#6c757d",
                  fontSize: "1.3rem",
                  userSelect: "none",
                }}
              >
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>
            {errors.password && (
              <div className="invalid-feedback d-block">{errors.password}</div>
            )}
          </div>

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

          <button
            type="submit"
            className="btn btn-danger w-100 rounded-pill fw-semibold shadow-sm"
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                ></span>
                Đang đăng nhập...
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="mb-0 text-muted">
            Chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="fw-semibold text-danger"
              style={{ textDecoration: "none" }}
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;