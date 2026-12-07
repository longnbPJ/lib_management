import React, { useEffect, useState, useContext, useRef } from "react";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { showError } from "../../components/Alert";
import "../../styles/Notification.css";
import HeaderHome from "../../components/HederHome";
import Header from "../../components/Header";
import { AuthContext } from "../../api/AuthProvider";
import Sidebar from "../../components/Sidebar";
import RealtimeToast from "../../components/RealtimeToast";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { WS_URL } from "../../config/endpoints";

const PAGE_SIZE = 10;

function NotificationPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [toast, setToast] = useState({ show: false, title: "", content: "" });

  const { account, loadingAccount } = useContext(AuthContext);
  const navigate = useNavigate();
  const clientRef = useRef(null);

  const rawRoleName =
    account?.roleName ||
    account?.role?.roleName ||
    account?.role?.name ||
    account?.role;
  const normalizedRole =
    typeof rawRoleName === "string" ? rawRoleName.toLowerCase() : "";
  const isLibrarian = normalizedRole === "librarian";

  const showRealtimeToast = (title, content) => {
    setToast({ show: false, title, content });
    setTimeout(() => {
      setToast({ show: true, title, content });
    }, 20);
  };

  const loadMyNotifications = async () => {
    try {
      const res = await api.get("/notifications/my");
      const data = res.data.result || [];

      const sorted = [...data].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setList(sorted);
      setCurrentPage(1);
    } catch (err) {
      console.log(err);
      showError("Không thể tải thông báo!");
    } finally {
      setLoading(false);
    }
  };

  const connectWS = () => {
    if (clientRef.current || !account?.accountId) return;

    const socket = new SockJS(WS_URL);

    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: () => {},
      onConnect: () => {
        client.subscribe(`/topic/notifications/${account.accountId}`, (msg) => {
          try {
            const data = JSON.parse(msg.body);

            if (data.type === "NEW_NOTIFICATION") {
              showRealtimeToast(data.title, data.content);
              loadMyNotifications();
            }
          } catch (err) {
            console.error("WS parse error: ", err);
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;
  };

  useEffect(() => {
    if (!account?.accountId) return;

    loadMyNotifications();
    connectWS();

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.accountId]);

  const totalCount = list.length;
  const readCount = list.filter((n) => n.isRead).length;
  const unreadCount = totalCount - readCount;

  const filteredList = list.filter((item) => {
    if (statusFilter === "read" && !item.isRead) return false;
    if (statusFilter === "unread" && item.isRead) return false;
    return true;
  });

  useEffect(() => {
    const totalPages =
      filteredList.length === 0
        ? 1
        : Math.ceil(filteredList.length / PAGE_SIZE);
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredList.length, currentPage]);

  const filteredCount = filteredList.length;
  const totalPages =
    filteredCount === 0 ? 1 : Math.ceil(filteredCount / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pagedList = filteredList.slice(startIndex, startIndex + PAGE_SIZE);

  const markAsRead = async (recipientId) => {
    try {
      await api.put(`/notifications/read/${recipientId}`);

      setList((prev) =>
        prev.map((n) =>
          n.recipientId === recipientId
            ? { ...n, isRead: true, readAt: new Date().toISOString() }
            : n
        )
      );

      window.dispatchEvent(
        new CustomEvent("notification-read", { detail: { recipientId } })
      );
    } catch (err) {
      console.log(err);
      showError("Không thể đánh dấu đã đọc!");
    }
  };

  const toggleOpen = (id, isRead) => {
    setOpenId((prev) => (prev === id ? null : id));
    if (!isRead) markAsRead(id);
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading || loadingAccount) return <p className="p-4">Đang tải...</p>;

  const renderNotificationList = () => (
    <>
      <div className="mb-3">
        <div className="d-flex flex-wrap gap-2 mb-2">
          <button
            className={`btn btn-sm ${
              statusFilter === "all" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => {
              setStatusFilter("all");
              setCurrentPage(1);
            }}
          >
            Tất cả
          </button>
          <button
            className={`btn btn-sm ${
              statusFilter === "unread" ? "btn-danger" : "btn-outline-danger"
            }`}
            onClick={() => {
              setStatusFilter("unread");
              setCurrentPage(1);
            }}
          >
            Chưa đọc
          </button>
          <button
            className={`btn btn-sm ${
              statusFilter === "read" ? "btn-success" : "btn-outline-success"
            }`}
            onClick={() => {
              setStatusFilter("read");
              setCurrentPage(1);
            }}
          >
            Đã đọc
          </button>
        </div>
      </div>

      <div className="mb-3 d-flex flex-wrap gap-3">
        <span className="badge bg-secondary">
          Tổng: <strong>{totalCount}</strong>
        </span>
        <span className="badge bg-success">
          Đã đọc: <strong>{readCount}</strong>
        </span>
        <span className="badge bg-danger">
          Chưa đọc: <strong>{unreadCount}</strong>
        </span>
      </div>

      {totalCount === 0 && (
        <p className="text-muted">Không có thông báo nào.</p>
      )}

      {totalCount > 0 && filteredCount === 0 && (
        <p className="text-muted">Không tìm thấy thông báo phù hợp.</p>
      )}

      {filteredCount > 0 && (
        <>
          <div className="table-container">
            <div className="list-group">
              {pagedList.map((item) => {
                const isOpen = openId === item.recipientId;

                return (
                  <div
                    key={item.recipientId}
                    className={`notification-item mb-3 p-3 ${
                      item.isRead ? "read" : "unread"
                    } ${isOpen ? "opening" : ""}`}
                    onClick={() => toggleOpen(item.recipientId, item.isRead)}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="notif-title d-flex align-items-center gap-2">
                        {item.title}

                        {item.isRead && (
                          <span className="text-success fw-semibold">
                            (Đã đọc)
                          </span>
                        )}

                        {!item.isRead && (
                          <span className="new-badge">Chưa đọc</span>
                        )}
                      </h5>

                      <div className="d-flex align-items-center gap-2">
                        {!item.isRead && <span className="status-dot"></span>}
                        <span className={`arrow-icon ${isOpen ? "open" : ""}`}>
                          ▼
                        </span>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="notif-content fade-down">
                        <p className="mb-2" style={{ whiteSpace: "pre-wrap" }}>
                          {item.content}
                        </p>

                        <small className="text-muted">
                          {item.createdAt.replace("T", " ").slice(0, 16)}
                        </small>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              >
                ← Trang trước
              </button>

              <span className="text-muted">
                Trang {currentPage} / {totalPages}
              </span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
              >
                Trang sau →
              </button>
            </div>
          )}
        </>
      )}
    </>
  );

  if (isLibrarian) {
    return (
      <>
        <Header />
        <div className="librarian-layout">
          <Sidebar />
          <div
            className="librarian-content"
            style={{
              marginLeft: "260px",
              paddingTop: "80px",
              paddingRight: "24px",
              paddingBottom: "24px",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="page-title mb-0">Thông báo của bạn</h2>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={handleBack}
              >
                <i className="bi bi-arrow-left me-1"></i>
                Quay lại
              </button>
            </div>

            <div className="card shadow-sm border-0 mt-2">
              <div className="card-body">{renderNotificationList()}</div>
            </div>
          </div>
        </div>

        <RealtimeToast
          show={toast.show}
          title={toast.title}
          content={toast.content}
          onClose={() => setToast({ show: false, title: "", content: "" })}
        />
      </>
    );
  }

  return (
    <>
      <HeaderHome />
      <Container style={{ paddingTop: "100px", paddingBottom: "40px" }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="page-title mb-0">Thông báo của bạn</h2>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={handleBack}
          >
            <i className="bi bi-arrow-left me-1"></i>
            Quay lại
          </button>
        </div>

        {renderNotificationList()}
      </Container>

      <RealtimeToast
        show={toast.show}
        title={toast.title}
        content={toast.content}
        onClose={() => setToast({ show: false, title: "", content: "" })}
      />
    </>
  );
}

export default NotificationPage;
