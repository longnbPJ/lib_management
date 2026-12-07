import React, { useMemo, useRef, useState, useEffect } from "react";
import { Card, Button } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import {
    FaUser,
    FaKey,
    FaSignOutAlt,
    FaBars,
    FaUniversity,
} from "react-icons/fa";

const SIDEBAR_WIDTH = 260;
const HEADER_OFFSET = 100;

const SidebarHome = ({ logout }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [open, setOpen] = useState(false);

    const idRef = useRef(`sb_${Math.random().toString(36).slice(2)}`);

    const activeKey = useMemo(() => {
        const path = location.pathname;
        if (path.startsWith("/profile")) return "profile";
        if (path.startsWith("/change-password")) return "password";
        if (path.startsWith("/borrowed")) return "borrowed";
        if (path.startsWith("/payment/history")) return "payment";
        if (path.startsWith("/bank-info")) return "bank";
        return "";
    }, [location.pathname]);

    useEffect(() => {
        const handler = (e) => {
            const openerId = e.detail?.openerId;
            if (openerId && openerId !== idRef.current) {
                setOpen(false);
            }
        };
        window.addEventListener("sidebar:open", handler);
        window.addEventListener("sidebar:close", handler);
        return () => {
            window.removeEventListener("sidebar:open", handler);
            window.removeEventListener("sidebar:close", handler);
        };
    }, []);

    const broadcastOpen = () => {
        window.dispatchEvent(
            new CustomEvent("sidebar:open", {
                detail: { openerId: idRef.current },
            })
        );
    };

    const broadcastClose = () => {
        window.dispatchEvent(
            new CustomEvent("sidebar:close", {
                detail: { openerId: idRef.current },
            })
        );
    };

    const doOpen = () => {
        broadcastOpen();
        setOpen(true);
    };

    const doClose = () => {
        broadcastClose();
        setOpen(false);
    };

    const go = (path) => {
        navigate(path);
        doClose();
    };

    return (
        <>
            <Button
                variant="light"
                onClick={doOpen}
                style={{
                    position: "fixed",
                    top: HEADER_OFFSET + 10,
                    left: 0,
                    zIndex: 3000,
                    borderRadius: "0 8px 8px 0",
                    border: "1px solid #ddd",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                    opacity: open ? 0 : 1,
                    pointerEvents: open ? "none" : "auto",
                    transition: "opacity 0.2s ease",
                }}
            >
                <FaBars />
            </Button>

            {open && (
                <div
                    onClick={doClose}
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.45)",
                        zIndex: 2500,
                    }}
                />
            )}

            <div
                style={{
                    position: "fixed",
                    top: HEADER_OFFSET,
                    left: 0,
                    width: SIDEBAR_WIDTH,
                    transform: open
                        ? "translateX(0)"
                        : `translateX(-${SIDEBAR_WIDTH}px)`,
                    transition: "transform 0.25s ease",
                    zIndex: 2600,
                    boxShadow: open ? "2px 0 12px rgba(0,0,0,0.2)" : "none",
                    height: "auto",
                    maxHeight: `calc(100vh - ${HEADER_OFFSET}px)`,
                    overflow: "hidden",
                    borderRadius: "0 12px 12px 0",
                }}
            >
                <Card
                    style={{
                        borderRadius: "0 12px 12px 0",
                        overflow: "hidden",
                    }}
                >
                    <Card.Body
                        className="p-2"
                        style={{
                            overflowY: "auto",
                            maxHeight: `calc(100vh - ${HEADER_OFFSET}px)`,
                        }}
                    >
                        <div className="d-flex align-items-center mb-2">
                            <Button
                                variant="light"
                                onClick={doClose}
                                style={{ border: "1px solid #ddd" }}
                            >
                                <FaBars />
                            </Button>
                            <h5 className="mb-0 ms-2">Menu</h5>
                        </div>

                        <Button
                            variant={activeKey === "profile" ? "primary" : "outline-primary"}
                            className="w-100 mb-2 d-flex align-items-center justify-content-center"
                            onClick={() => go("/profile")}
                        >
                            <FaUser className="me-2" /> Thông tin tài khoản
                        </Button>

                        <Button
                            variant={activeKey === "password" ? "warning" : "outline-warning"}
                            className="w-100 mb-2 d-flex align-items-center justify-content-center"
                            onClick={() => go("/change-password")}
                        >
                            <FaKey className="me-2" /> Đổi mật khẩu
                        </Button>

                        <Button
                            variant={activeKey === "bank" ? "secondary" : "outline-secondary"}
                            className="w-100 mb-2 d-flex align-items-center justify-content-center"
                            onClick={() => go("/bank-info")}
                        >
                            <FaUniversity className="me-2" /> Thông tin ngân hàng
                        </Button>

                        <Button
                            variant={activeKey === "borrowed" ? "info" : "outline-info"}
                            className="w-100 mb-2 d-flex align-items-center justify-content-center"
                            onClick={() => go("/borrowed")}
                        >
                            <i className="bi bi-book me-2"></i> Đơn sách của tôi
                        </Button>

                        <Button
                            variant={activeKey === "payment" ? "success" : "outline-success"}
                            className="w-100 mb-2 d-flex align-items-center justify-content-center"
                            onClick={() => go("/payment/history")}
                        >
                            <i className="bi bi-receipt me-2"></i> Lịch sử thanh toán
                        </Button>

                        <Button
                            variant="outline-danger"
                            className="w-100 d-flex align-items-center justify-content-center"
                            onClick={() => {
                                logout();
                                go("/");
                            }}
                        >
                            <FaSignOutAlt className="me-2" /> Đăng xuất
                        </Button>
                    </Card.Body>
                </Card>
            </div>
        </>
    );
};

export default SidebarHome;