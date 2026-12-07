import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/axios";
import { FaEye, FaEyeSlash, FaLock } from "react-icons/fa";

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
        newPass: "",
        confirmPass: ""
    });
    const [showPassword, setShowPassword] = useState({
        newPass: false,
        confirmPass: false
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState("");
    const [fromSetUsername, setFromSetUsername] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tokenFromUrl = params.get("token");
        const from = params.get("from");

        if (!tokenFromUrl) {
            setErrors({ general: "Token không hợp lệ!" });
            setTimeout(() => navigate("/login"), 2000);
            return;
        }

        setToken(tokenFromUrl);
        setFromSetUsername(from === "set-username");
    }, [location, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        // Validation phía client
        if (formData.newPass !== formData.confirmPass) {
            setErrors({ confirmPass: "Mật khẩu xác nhận không khớp!" });
            return;
        }

        setLoading(true);

        try {
            const res = await api.post(`/auth/set-password?token=${token}`, formData);

            if (res.data.code === 1000) {
                // Hiển thị thông báo thành công và chuyển đến login
                setErrors({});
                navigate("/login", {
                    state: {
                        message: "Đặt mật khẩu thành công! Vui lòng đăng nhập.",
                        type: "success"
                    }
                });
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
                {/* Logo & tiêu đề */}
                <div className="text-center mb-4 mt-2">
                    <h3 className="fw-bold text-danger mb-0">
                        <i className="bi bi-shield-lock-fill me-2"></i>
                        {fromSetUsername ? "Đặt mật khẩu" : "Đặt lại mật khẩu"}
                    </h3>
                    <p className="text-muted small mt-2">
                        Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa,
                        chữ thường, số và ký tự đặc biệt
                    </p>
                </div>

                {/* Alert */}
                {errors.general && (
                    <div className="alert alert-danger py-2">
                        {errors.general}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Mật khẩu mới */}
                    <div className="mb-3">
                        <label className="form-label fw-semibold">
                            <FaLock className="me-1" />
                            Mật khẩu mới <span style={{ color: "red" }}>*</span>
                        </label>

                        <div className="d-flex align-items-center" style={{ gap: "8px" }}>
                            <input
                                type={showPassword.newPass ? "text" : "password"}
                                name="newPass"
                                placeholder="Ít nhất 6 ký tự, gồm chữ hoa, số, ký tự đặc biệt"
                                value={formData.newPass}
                                onChange={handleChange}
                                className={`form-control ${errors.newPass ? "is-invalid" : ""}`}
                                style={{ flex: 1, height: "40px" }}
                                autoFocus
                            />
                            <span
                                onClick={() => setShowPassword((prev) => ({
                                    ...prev,
                                    newPass: !prev.newPass
                                }))}
                                style={{
                                    cursor: "pointer",
                                    color: "#6c757d",
                                    fontSize: "1.2rem",
                                    flexShrink: 0,
                                }}
                            >
                                {showPassword.newPass ? <FaEye /> : <FaEyeSlash />}
                            </span>
                        </div>

                        {errors.newPass && (
                            <div className="invalid-feedback d-block mt-1">
                                {errors.newPass}
                            </div>
                        )}
                    </div>

                    {/* Xác nhận mật khẩu */}
                    <div className="mb-4">
                        <label className="form-label fw-semibold">
                            <FaLock className="me-1" />
                            Xác nhận mật khẩu <span style={{ color: "red" }}>*</span>
                        </label>

                        <div className="d-flex align-items-center" style={{ gap: "8px" }}>
                            <input
                                type={showPassword.confirmPass ? "text" : "password"}
                                name="confirmPass"
                                placeholder="Nhập lại mật khẩu"
                                value={formData.confirmPass}
                                onChange={handleChange}
                                className={`form-control ${errors.confirmPass ? "is-invalid" : ""}`}
                                style={{ flex: 1, height: "40px" }}
                            />
                            <span
                                onClick={() => setShowPassword((prev) => ({
                                    ...prev,
                                    confirmPass: !prev.confirmPass
                                }))}
                                style={{
                                    cursor: "pointer",
                                    color: "#6c757d",
                                    fontSize: "1.2rem",
                                    flexShrink: 0,
                                }}
                            >
                                {showPassword.confirmPass ? <FaEye /> : <FaEyeSlash />}
                            </span>
                        </div>

                        {errors.confirmPass && (
                            <div className="invalid-feedback d-block mt-1">
                                {errors.confirmPass}
                            </div>
                        )}
                    </div>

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
                            "Xác nhận"
                        )}
                    </button>
                </form>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default ResetPasswordPage;