import React, { useContext, useEffect, useState } from "react";
import {
    Container,
    Card,
    Button,
    Form,
    Alert,
    Spinner,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../api/AuthProvider";
import api from "../../api/axios";
import HeaderHome from "../../components/HederHome";
import SidebarHome from "../../components/SidebarHome";
import {
    showConfirm,
    showSuccess,
    showError,
    showToast,
} from "../../components/Alert";
import { FaKey, FaEye, FaEyeSlash } from "react-icons/fa";

const ChangePasswordPage = () => {
    const navigate = useNavigate();
    const { account, loadingAccount, logout, isLoggingOut } =
        useContext(AuthContext);

    const [passForm, setPassForm] = useState({
        oldPass: "",
        newPass: "",
        confirmNewPass: "",
    });
    const [passErrors, setPassErrors] = useState({});
    const [passMessage, setPassMessage] = useState("");
    const [passSuccess, setPassSuccess] = useState(false);

    const [showPassword, setShowPassword] = useState({
        oldPass: false,
        newPass: false,
        confirmNewPass: false,
    });

    useEffect(() => {
        if (loadingAccount) return;
        if (isLoggingOut) return;
        if (account === null) navigate("/login");
    }, [account, loadingAccount, isLoggingOut, navigate]);

    const handleChangePass = async () => {
        if (!passForm.oldPass && !passForm.newPass && !passForm.confirmNewPass) {
            setPassErrors({});
            setPassMessage("");
            setPassSuccess(false);
            showToast("Thông tin không thay đổi", "info");
            return;
        }

        const confirmed = await showConfirm(
            "Xác nhận",
            "Bạn có chắc muốn đổi mật khẩu?"
        );
        if (!confirmed) return;

        setPassErrors({});
        setPassMessage("");
        setPassSuccess(false);

        const errs = {};
        if (!passForm.oldPass) errs.oldPass = "Vui lòng nhập mật khẩu cũ";
        if (!passForm.newPass) errs.newPass = "Vui lòng nhập mật khẩu mới";
        if (!passForm.confirmNewPass)
            errs.confirmNewPass = "Vui lòng xác nhận mật khẩu mới";
        if (
            passForm.newPass &&
            passForm.confirmNewPass &&
            passForm.newPass !== passForm.confirmNewPass
        ) {
            errs.confirmNewPass = "Mật khẩu xác nhận không khớp";
        }
        if (Object.keys(errs).length > 0) {
            setPassErrors(errs);
            return;
        }

        try {
            const res = await api.put("/my-info/changePassword", {
                oldPass: passForm.oldPass,
                newPass: passForm.newPass,
            });

            const data = res.data;
            if (data.code === 1000) {
                showSuccess(data.message || "Đổi mật khẩu thành công");
                setPassSuccess(true);
                setPassMessage("");
                setPassForm({ oldPass: "", newPass: "", confirmNewPass: "" });
                setPassErrors({});
            } else {
                setPassSuccess(false);
                if (data.result && typeof data.result === "object") {
                    setPassErrors(data.result);
                } else {
                    setPassMessage(data.message || "Đổi mật khẩu thất bại");
                    showError(data.message || "Đổi mật khẩu thất bại");
                }
            }
        } catch (err) {
            const data = err.response?.data;
            if (data?.result && typeof data.result === "object") {
                setPassErrors(data.result);
            } else {
                setPassMessage(data?.message || "Đổi mật khẩu thất bại");
                showError(data?.message || "Đổi mật khẩu thất bại");
            }
        }
    };

    if (loadingAccount) return <Spinner animation="border" />;

    return (
        <div style={{ paddingTop: "100px" }}>
            <HeaderHome />
            <SidebarHome logout={logout} />

            {/* container thường để có lề */}
            <Container className="py-4" style={{ marginTop: "70px" }}>
                <h2 className="mt-3">Đổi mật khẩu</h2>
                <Card>
                    <Card.Body>
                        {passMessage && (
                            <Alert variant={passSuccess ? "success" : "danger"}>
                                {passMessage}
                            </Alert>
                        )}

                        <Form>
                            {["oldPass", "newPass", "confirmNewPass"].map((field) => (
                                <Form.Group className="mb-3" key={field}>
                                    <Form.Label>
                                        <FaKey className="me-1" />
                                        {field === "oldPass"
                                            ? "Mật khẩu cũ"
                                            : field === "newPass"
                                                ? "Mật khẩu mới"
                                                : "Xác nhận mật khẩu mới"}
                                    </Form.Label>

                                    <div className="d-flex align-items-center" style={{ gap: "8px" }}>
                                        <Form.Control
                                            type={showPassword[field] ? "text" : "password"}
                                            value={passForm[field]}
                                            onChange={(e) => {
                                                setPassForm({
                                                    ...passForm,
                                                    [field]: e.target.value,
                                                });
                                                setPassErrors((prev) => ({
                                                    ...prev,
                                                    [field]: "",
                                                }));
                                            }}
                                            isInvalid={!!passErrors[field]}
                                            style={{ flex: 1, height: "40px" }}
                                        />

                                        <span
                                            onClick={() =>
                                                setShowPassword((prev) => ({
                                                    ...prev,
                                                    [field]: !prev[field],
                                                }))
                                            }
                                            style={{
                                                cursor: "pointer",
                                                color: "#6c757d",
                                                fontSize: "1.2rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {showPassword[field] ? <FaEye /> : <FaEyeSlash />}
                                        </span>
                                    </div>

                                    {passErrors[field] && (
                                        <Form.Control.Feedback
                                            type="invalid"
                                            style={{ display: "block", marginTop: "4px" }}
                                        >
                                            {passErrors[field]}
                                        </Form.Control.Feedback>
                                    )}
                                </Form.Group>
                            ))}

                            <div className="mt-3 d-flex justify-content-start">
                                <Button
                                    variant="success"
                                    style={{ height: "40px", minWidth: "70px" }}
                                    onClick={handleChangePass}
                                >
                                    Lưu
                                </Button>

                                <Button
                                    variant="secondary"
                                    className="ms-2"
                                    onClick={() => {
                                        setPassForm({
                                            oldPass: "",
                                            newPass: "",
                                            confirmNewPass: "",
                                        });
                                        setPassErrors({});
                                        setPassMessage("");
                                        setPassSuccess(false);
                                    }}
                                >
                                    Hủy
                                </Button>
                            </div>
                        </Form>
                    </Card.Body>
                </Card>
            </Container>
        </div>
    );
};

export default ChangePasswordPage;