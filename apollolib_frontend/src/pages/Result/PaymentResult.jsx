import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, Clock } from "lucide-react";

function PaymentResult() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [result, setResult] = useState(null);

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

    useEffect(() => {
        const success = searchParams.get("success") === "true";
        const vnpTxnRef = searchParams.get("vnp_TxnRef");
        const vnpResponseCode = searchParams.get("vnp_ResponseCode");
        const message = searchParams.get("message");
        const orderId = searchParams.get("orderId");
        const source = searchParams.get("source");
        const flow = searchParams.get("flow") || "online"; // online | offline

        setResult({
            success,
            vnpTxnRef,
            vnpResponseCode,
            message: decodeURIComponent(message || ""),
            orderId,
            source,
            flow,
        });
    }, [searchParams]);

    const getIcon = () => {
        if (result?.success) {
            return <CheckCircle size={80} className="text-success" />;
        } else if (result?.vnpResponseCode === "24") {
            return <Clock size={80} className="text-warning" />;
        } else {
            return <XCircle size={80} className="text-danger" />;
        }
    };

    const getTitle = () => {
        if (result?.success) return "Thanh toán thành công!";
        if (result?.vnpResponseCode === "24") return "Giao dịch đã bị hủy";
        return "Thanh toán thất bại!";
    };

    const getDescription = () => {
        if (result?.success) {
            return `Đơn hàng #${result.orderId} đã được thanh toán thành công qua VNPay.`;
        }
        return result?.message || "Giao dịch không thành công. Vui lòng thử lại.";
    };

    if (!result) {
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
                <div className="text-center">
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Đang xử lý kết quả thanh toán...</p>
                </div>
            </div>
        );
    }

    const isOfflineFlow = result.flow === "offline";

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
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-6">
                        <div
                            className="card shadow-lg border-0"
                            style={{ borderRadius: "15px" }}
                        >
                            <div className="card-body text-center p-5">
                                <div className="mb-4">{getIcon()}</div>

                                <h2 className="mb-3">{getTitle()}</h2>
                                <p className="text-muted mb-4">{getDescription()}</p>

                                <div className="bg-light rounded p-3 mb-4">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted">Mã giao dịch:</span>
                                        <strong>{result.vnpTxnRef}</strong>
                                    </div>

                                    {result.orderId && (
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Mã đơn hàng:</span>
                                            <strong>#{result.orderId}</strong>
                                        </div>
                                    )}

                                    <div className="d-flex justify-content-between">
                                        <span className="text-muted">Mã phản hồi:</span>
                                        <strong>{result.vnpResponseCode}</strong>
                                    </div>
                                </div>

                                <div className="d-flex gap-3 justify-content-center">
                                    {isOfflineFlow ? (
                                        // ===== OFFLINE FLOW: luôn về librarian =====
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => {
                                                if (result.success) {
                                                    navigate("/librarian/borrow", {
                                                        state: {
                                                            orderId: result.orderId,
                                                            fromVnpay: true,
                                                        },
                                                    });
                                                } else {
                                                    navigate("/librarian/borrow");
                                                }
                                            }}
                                        >
                                            Quay lại giỏ hàng
                                        </button>
                                    ) : (
                                        // ===== ONLINE FLOW: luôn theo user flow =====
                                        <>
                                            {result.success && result.orderId && (
                                                <button
                                                    className="btn btn-primary"
                                                    onClick={() => navigate("/borrowed")}
                                                >
                                                    Xem đơn hàng
                                                </button>
                                            )}
                                            <button
                                                className="btn btn-outline-secondary"
                                                onClick={() => navigate("/")}
                                            >
                                                Về trang chủ
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PaymentResult;