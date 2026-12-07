import React, { useContext, useEffect, useState } from "react";
import {
    Container,
    Row,
    Col,
    Spinner,
    Card,
    Button,
    Form,
    Alert,
} from "react-bootstrap";
import api from "../../api/axios";
import {
    showConfirm,
    showSuccess,
    showError,
    showToast,
} from "../../components/Alert";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../api/AuthProvider";
import HeaderHome from "../../components/HederHome";
import SidebarHome from "../../components/SidebarHome";
import bankList from "../../data/bank.json";

const BankInfoPage = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);

    const { account, loadingAccount, logout, updateAccount, isLoggingOut } =
        useContext(AuthContext);

    const [bankInfo, setBankInfo] = useState({
        bankAccountNumber: "",
        bankName: "",
        bankCode: "",
    });
    const [showBankDropdown, setShowBankDropdown] = useState(false);
    const [bankSearch, setBankSearch] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        if (loadingAccount) return;
        if (isLoggingOut) return;
        if (account === null) navigate("/login");
    }, [account, loadingAccount, isLoggingOut, navigate]);

    useEffect(() => {
        api
            .get("/my-info")
            .then((res) => {
                const data = res.data.result;
                setUser(data);
                setBankInfo({
                    bankAccountNumber: data.bankAccountNumber || "",
                    bankName: data.bankName || "",
                    bankCode: data.bankCode || "",
                });
                setBankSearch(data.bankName || "");
            })
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <Spinner animation="border" />;
    if (!user) return <p>Không có dữ liệu người dùng</p>;

    const handleSaveBankInfo = async (skipConfirm = false) => {
        // check thay đổi giống profile
        const hasChanged =
            (bankInfo.bankName || "") !== (user.bankName || "") ||
            (bankInfo.bankAccountNumber || "") !== (user.bankAccountNumber || "") ||
            (bankInfo.bankCode || "") !== (user.bankCode || "");

        if (!hasChanged) {
            showToast("Thông tin không thay đổi", "info");
            return true;
        }

        if (!skipConfirm) {
            const confirmed = await showConfirm(
                "Xác nhận",
                "Bạn có chắc muốn cập nhật thông tin ngân hàng?"
            );
            if (!confirmed) return false;
        }

        setErrors({});
        setMessage("");
        setSuccess(false);

        try {
            const res = await api.put("/my-info/bank", bankInfo);
            const data = res?.data;

            if (data.code === 1000) {
                const updatedUser = data.result;

                showSuccess(data.message || "Cập nhật thông tin ngân hàng thành công");
                setSuccess(true);
                setMessage("");

                setUser(updatedUser);
                localStorage.setItem("profileData", JSON.stringify(updatedUser));
                updateAccount(updatedUser);

                return true;
            }

            setSuccess(false);
            if (data.result && typeof data.result === "object") {
                setErrors(data.result);
                setMessage("");
            } else {
                setMessage(data.message || "Cập nhật thất bại");
                showError(data.message || "Cập nhật thất bại");
            }
            return false;
        } catch (err) {
            const data = err.response?.data;
            setSuccess(false);

            if (data?.result && typeof data.result === "object") {
                setErrors(data.result);
                setMessage("");
            } else {
                setMessage(data?.message || "Cập nhật thất bại");
                showError(data?.message || "Cập nhật thất bại");
            }
            return false;
        }
    };

    return (
        <div style={{ paddingTop: "100px" }}>
            <HeaderHome />
            <SidebarHome logout={logout} />

            <Container className="py-4" style={{ marginTop: "70px" }}>
                <Row>
                    <Col md={12}>
                        <h2 className="mt-3">Thông tin ngân hàng</h2>

                        <Card>
                            <Card.Body>
                                {message && (
                                    <Alert variant={success ? "success" : "danger"}>
                                        {message}
                                    </Alert>
                                )}

                                <Row className="mb-3">
                                    <Col md={3}>
                                        <strong>Ngân hàng:</strong>
                                    </Col>
                                    <Col>
                                        <div style={{ position: "relative" }}>
                                            <Form.Control
                                                type="text"
                                                placeholder="Chọn ngân hàng..."
                                                value={bankInfo.bankName}
                                                onClick={() => setShowBankDropdown(!showBankDropdown)}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setBankSearch(value);
                                                    setShowBankDropdown(true);
                                                    setBankInfo((prev) => ({ ...prev, bankName: value }));
                                                    setErrors((prev) => ({ ...prev, bankName: "" }));
                                                }}
                                                isInvalid={!!errors.bankName}
                                            />

                                            {errors.bankName && (
                                                <Form.Control.Feedback
                                                    type="invalid"
                                                    style={{ display: "block" }}
                                                >
                                                    {errors.bankName}
                                                </Form.Control.Feedback>
                                            )}

                                            {showBankDropdown && (
                                                <div
                                                    style={{
                                                        position: "absolute",
                                                        top: "100%",
                                                        left: 0,
                                                        width: "100%",
                                                        maxHeight: "250px",
                                                        overflowY: "auto",
                                                        background: "#fff",
                                                        border: "1px solid #ddd",
                                                        borderRadius: "5px",
                                                        zIndex: 1000,
                                                    }}
                                                >
                                                    {bankList
                                                        .filter((b) => b.atmBin?.length > 0)
                                                        .filter((bank) => {
                                                            const search = bankSearch.toLowerCase();
                                                            return (
                                                                bank.vn_name?.toLowerCase().includes(search) ||
                                                                bank.shortName?.toLowerCase().includes(search) ||
                                                                bank.en_name?.toLowerCase().includes(search)
                                                            );
                                                        })
                                                        .map((bank) => (
                                                            <div
                                                                key={bank.atmBin}
                                                                onClick={() => {
                                                                    setBankInfo((prev) => ({
                                                                        ...prev,
                                                                        bankName: bank.vn_name,
                                                                        bankCode: bank.atmBin,
                                                                    }));
                                                                    setShowBankDropdown(false);
                                                                    setBankSearch(bank.vn_name);
                                                                    setErrors((prev) => ({
                                                                        ...prev,
                                                                        bankName: "",
                                                                        bankCode: "",
                                                                    }));
                                                                }}
                                                                style={{
                                                                    padding: "8px 12px",
                                                                    cursor: "pointer",
                                                                    borderBottom: "1px solid #eee",
                                                                }}
                                                                onMouseEnter={(e) =>
                                                                    (e.target.style.background = "#f3f3f3")
                                                                }
                                                                onMouseLeave={(e) =>
                                                                    (e.target.style.background = "white")
                                                                }
                                                            >
                                                                {bank.vn_name} ({bank.shortName})
                                                            </div>
                                                        ))}

                                                    {bankList.filter((bank) => {
                                                        const search = bankSearch.toLowerCase();
                                                        return (
                                                            bank.vn_name?.toLowerCase().includes(search) ||
                                                            bank.shortName?.toLowerCase().includes(search) ||
                                                            bank.en_name?.toLowerCase().includes(search)
                                                        );
                                                    }).length === 0 && (
                                                            <div className="p-2 text-muted">
                                                                Không tìm thấy ngân hàng
                                                            </div>
                                                        )}
                                                </div>
                                            )}
                                        </div>
                                    </Col>
                                </Row>

                                <Row className="mb-3">
                                    <Col md={3}>
                                        <strong>Số tài khoản:</strong>
                                    </Col>
                                    <Col>
                                        <Form.Control
                                            type="text"
                                            value={bankInfo.bankAccountNumber}
                                            onChange={(e) => {
                                                setBankInfo((prev) => ({
                                                    ...prev,
                                                    bankAccountNumber: e.target.value,
                                                }));
                                                setErrors((prev) => ({
                                                    ...prev,
                                                    bankAccountNumber: "",
                                                }));
                                            }}
                                            placeholder="Nhập số tài khoản"
                                            isInvalid={!!errors.bankAccountNumber}
                                        />

                                        {errors.bankAccountNumber && (
                                            <Form.Control.Feedback
                                                type="invalid"
                                                style={{ display: "block" }}
                                            >
                                                {errors.bankAccountNumber}
                                            </Form.Control.Feedback>
                                        )}
                                    </Col>
                                </Row>

                                <div className="mt-3">
                                    <Button
                                        variant="success"
                                        style={{ height: "40px", minWidth: "70px" }}
                                        onClick={handleSaveBankInfo}
                                    >
                                        Lưu
                                    </Button>

                                    <Button
                                        variant="secondary"
                                        className="ms-2"
                                        onClick={() => {
                                            setBankInfo({
                                                bankAccountNumber: user.bankAccountNumber || "",
                                                bankName: user.bankName || "",
                                                bankCode: user.bankCode || "",
                                            });
                                            setBankSearch(user.bankName || "");
                                            setErrors({});
                                            setMessage("");
                                            setSuccess(false);
                                            setShowBankDropdown(false);
                                        }}
                                    >
                                        Hủy
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default BankInfoPage;