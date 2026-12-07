import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { FaEnvelope } from "react-icons/fa";

const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleChange = (e) => {
        setEmail(e.target.value);
        setErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const res = await api.post(`/auth/forgot-password?email=${email}`);

            if (res.data.code === 1000) {
                setSent(true);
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

    if (sent) {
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
                        <h4 className="fw-bold mb-3">Email đã được gửi!</h4>
                        <p className="text-muted mb-4">
                            Vui lòng kiểm tra hộp thư của bạn và làm theo hướng dẫn
                            để đặt lại mật khẩu.
                        </p>
                        <button
                            className="btn btn-primary rounded-pill px-4"
                            onClick={() => navigate("/login")}
                        >
                            Quay lại đăng nhập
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
                        <i className="bi bi-key-fill me-2"></i>
                        Quên mật khẩu
                    </h3>
                    <p className="text-muted small mt-2">
                        Nhập email của bạn để nhận liên kết đặt lại mật khẩu
                    </p>
                </div>

                {/* Alert */}
                {errors.general && (
                    <div className="alert alert-danger py-2">
                        {errors.general}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="form-label fw-semibold">
                            <FaEnvelope className="me-1" />
                            Email <span style={{ color: "red" }}>*</span>
                        </label>
                        <input
                            type="email"
                            placeholder="Nhập email của bạn"
                            value={email}
                            onChange={handleChange}
                            className={`form-control ${errors.email ? "is-invalid" : ""}`}
                            autoFocus
                        />
                        {errors.email && (
                            <div className="invalid-feedback">
                                {errors.email}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-danger w-100 rounded-pill fw-semibold shadow-sm mb-3"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Đang gửi...
                            </>
                        ) : (
                            "Gửi yêu cầu"
                        )}
                    </button>

                    <div className="text-center">
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="btn btn-link fw-semibold p-0"
                            style={{
                                color: "#6c757d",
                                textDecoration: "none",
                                fontSize: "0.9rem",
                                transition: "all 0.2s ease",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#b31217")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "#6c757d")}
                        >
                            <i className="bi bi-arrow-left me-1"></i>
                            Quay lại đăng nhập
                        </button>
                    </div>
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

export default ForgotPasswordPage;