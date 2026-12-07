import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/axios";
import { FaUserTag } from "react-icons/fa";

const SetUsernamePage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [username, setUsername] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tokenFromUrl = params.get("token");

        if (!tokenFromUrl) {
            setErrors({ general: "Token không hợp lệ!" });
            setTimeout(() => navigate("/login"), 2000);
            return;
        }

        setToken(tokenFromUrl);
    }, [location, navigate]);

    const handleChange = (e) => {
        setUsername(e.target.value);
        setErrors((prev) => ({ ...prev, userName: "", general: "" }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const res = await api.post(`/auth/set-username?token=${token}`, {
                userName: username
            });

            if (res.data.code === 1000) {
                // Chuyển sang trang đặt mật khẩu với cùng token
                navigate(`/reset-password?token=${token}&from=set-username`);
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
                        <i className="bi bi-person-plus-fill me-2"></i>
                        Đặt Username
                    </h3>
                    <p className="text-muted small mt-2">
                        Tài khoản của bạn đã được Admin tạo.<br />
                        Vui lòng đặt username để tiếp tục.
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
                            <FaUserTag className="me-1" />
                            Tên đăng nhập <span style={{ color: "red" }}>*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="Nhập username (4-50 ký tự)"
                            value={username}
                            onChange={handleChange}
                            className={`form-control ${errors.userName ? "is-invalid" : ""}`}
                            autoFocus
                        />
                        {errors.userName && (
                            <div className="invalid-feedback">
                                {errors.userName}
                            </div>
                        )}
                        <small className="text-muted">
                            Username phải có từ 4-50 ký tự
                        </small>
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
                            "Tiếp tục"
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

export default SetUsernamePage;