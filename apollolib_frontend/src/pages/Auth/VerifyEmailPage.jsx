import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Container, Card, Alert, Button, Spinner } from "react-bootstrap";
import api from "../../api/axios";

const VerifyEmailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [status, setStatus] = useState({
        loading: true,
        type: "",
        message: "",
        token: ""
    });

    // ✅ SỬA: Thêm ref để ngăn chặn gọi 2 lần
    const hasVerified = useRef(false);

    const getTokenFromQuery = () => {
        const params = new URLSearchParams(location.search);
        return params.get("token");
    };

    useEffect(() => {
        // ✅ QUAN TRỌNG: Nếu đã verify rồi thì return ngay
        if (hasVerified.current) {
            console.log("⏭️ Already verified, skipping...");
            return;
        }

        const token = getTokenFromQuery();

        console.log("========================================");
        console.log("🔍 VERIFY EMAIL - START");
        console.log("Token from URL:", token);
        console.log("========================================");

        if (!token) {
            setStatus({
                loading: false,
                type: "invalid",
                message: "Token không hợp lệ!",
                token: ""
            });
            return;
        }

        const verifyEmail = async () => {
            // ✅ Đánh dấu đã bắt đầu verify
            hasVerified.current = true;

            try {
                console.log("📤 Sending request to:", `/auth/verify-email?token=${token}`);

                const response = await api.get(`/auth/verify-email?token=${token}`, {
                    validateStatus: () => true,
                });

                console.log("========================================");
                console.log("📥 RESPONSE RECEIVED:");
                console.log("Status:", response.status);
                console.log("response.data.result:", response.data?.result);
                console.log("========================================");

                const { data } = response;
                const result = data?.result;

                console.log("🔍 Checking result.type:", result?.type);

                if (result && result.type) {
                    console.log("✅ Found type:", result.type);

                    switch (result.type) {
                        case "register_success":
                            console.log("✅ Case: register_success");
                            setStatus({
                                loading: false,
                                type: "register_success",
                                message: data.message || "Xác thực email thành công!",
                                token: ""
                            });
                            setTimeout(() => navigate("/login"), 3000);
                            break;

                        case "admin_create_requires_password":
                            console.log("✅ Case: admin_create_requires_password");
                            setStatus({
                                loading: false,
                                type: "admin_create_requires_password",
                                message: data.message || "Vui lòng đặt username và mật khẩu.",
                                token: result.token
                            });
                            break;

                        case "change_email_success":
                            console.log("✅ Case: change_email_success");
                            setStatus({
                                loading: false,
                                type: "change_email_success",
                                message: data.message || "Xác thực email mới thành công!",
                                token: ""
                            });
                            setTimeout(() => navigate("/profile"), 3000);
                            break;

                        case "reset_password":
                            console.log("✅ Case: reset_password");
                            setStatus({
                                loading: false,
                                type: "reset_password",
                                message: data.message || "Vui lòng đặt mật khẩu mới.",
                                token: result.token
                            });
                            break;

                        case "used":
                            console.log("⚠️ Case: used");
                            setStatus({
                                loading: false,
                                type: "used",
                                message: data.message || "Token đã được sử dụng.",
                                token: ""
                            });
                            break;

                        case "expired":
                            console.log("⚠️ Case: expired");
                            setStatus({
                                loading: false,
                                type: "expired",
                                message: data.message || "Token đã hết hạn.",
                                token: ""
                            });
                            break;

                        default:
                            console.log("ℹ️ Case: default");
                            setStatus({
                                loading: false,
                                type: "success",
                                message: data.message || "Xác thực thành công!",
                                token: ""
                            });
                    }
                } else {
                    console.log("❌ No result.type found!");

                    setStatus({
                        loading: false,
                        type: "error",
                        message: data?.message || "Xác thực thất bại!",
                        token: ""
                    });
                }
            } catch (err) {
                console.log("========================================");
                console.log("❌ ERROR CAUGHT:");
                console.error("Error:", err);
                console.log("========================================");

                setStatus({
                    loading: false,
                    type: "error",
                    message: err.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại!",
                    token: ""
                });
            }
        };

        verifyEmail();
    }, []);

    const renderActionButton = () => {
        switch (status.type) {
            case "register_success":
                return (
                    <Button variant="primary" onClick={() => navigate("/login")}>
                        Đăng nhập ngay
                    </Button>
                );

            case "admin_create_requires_password":
                return (
                    <Button
                        variant="primary"
                        onClick={() => navigate(`/set-username?token=${status.token}`)}
                    >
                        Đặt Username và Mật khẩu
                    </Button>
                );

            case "reset_password":
                return (
                    <Button
                        variant="primary"
                        onClick={() => navigate(`/reset-password?token=${status.token}`)}
                    >
                        Đặt mật khẩu mới
                    </Button>
                );

            case "change_email_success":
                return (
                    <Button variant="primary" onClick={() => navigate("/profile")}>
                        Quay lại trang cá nhân
                    </Button>
                );

            case "expired":
                return (
                    <Button variant="warning" onClick={() => navigate("/login")}>
                        Quay lại đăng nhập
                    </Button>
                );

            case "used":
                return (
                    <Button variant="primary" onClick={() => navigate("/login")}>
                        Đăng nhập
                    </Button>
                );

            case "error":
            case "invalid":
                return (
                    <Button variant="danger" onClick={() => navigate("/")}>
                        Quay lại trang chủ
                    </Button>
                );

            default:
                return null;
        }
    };

    const getAlertVariant = () => {
        if (status.type === "register_success" ||
            status.type === "change_email_success" ||
            status.type === "success") {
            return "success";
        }
        if (status.type === "admin_create_requires_password" ||
            status.type === "reset_password") {
            return "info";
        }
        if (status.type === "expired" || status.type === "used") {
            return "warning";
        }
        return "danger";
    };

    return (
        <Container className="d-flex justify-content-center align-items-center mt-5">
            <Card className="p-4 shadow" style={{ width: "500px" }}>
                {status.loading ? (
                    <div className="text-center">
                        <Spinner animation="border" />
                        <p className="mt-3">Đang xác thực email...</p>
                    </div>
                ) : (
                    <>
                        <Alert variant={getAlertVariant()} className="text-center">
                            <div style={{ marginBottom: "1rem" }}>{status.message}</div>
                            {status.type === "register_success" && (
                                <div>Đang chuyển hướng đăng nhập...</div>
                            )}
                            {status.type === "change_email_success" && (
                                <div>Đang chuyển về trang cá nhân...</div>
                            )}
                        </Alert>
                        <div className="text-center mt-3">{renderActionButton()}</div>
                    </>
                )}
            </Card>
        </Container>
    );
};

export default VerifyEmailPage;