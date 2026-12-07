import React, { useEffect, useState, useContext, useRef } from "react";
import { AuthContext } from "../api/AuthProvider";
import { getMyNotifications, markAsRead } from "../api/notificationApi";
import RealtimeToast from "./RealtimeToast";
import { showError } from "./Alert";
import { Modal, Button } from "react-bootstrap";
import "../styles/NotificationBell.css";

// Thêm STOMP + SockJS
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { WS_URL } from "../config/endpoints";

function NotificationBell() {
  const { account } = useContext(AuthContext);

  const [unread, setUnread] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);

  const [toast, setToast] = useState({ show: false, title: "", content: "" });

  const dropdownRef = useRef(null);
  const bellRef = useRef(null);
  const wsClientRef = useRef(null); // WebSocket/STOMP client

  // ===== CLICK OUTSIDE =====
  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const showRealtimeToast = (title, content) => {
    setToast({ show: false, title, content });
    setTimeout(() => {
      setToast({ show: true, title, content });
    }, 20);
  };

  const handleToastClose = () => {
    setToast({ show: false, title: "", content: "" });
  };

  // ===== LOAD DANH SÁCH THÔNG BÁO =====
  const loadNotifications = async () => {
    try {
      const res = await getMyNotifications();
      const list = res.result || [];

      // đảm bảo sort mới nhất lên đầu (BE đã order, nhưng thêm cho chắc)
      const sorted = [...list].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setNotifications(sorted);
      setUnread(sorted.filter((n) => !n.isRead).length);
    } catch (err) {
      console.error(err);
    }
  };

  // ===== KẾT NỐI WEBSOCKET/STOMP =====
  const connectWebSocket = () => {
    if (wsClientRef.current || !account?.accountId) return;
    const wsUrl = WS_URL;

    const socket = new SockJS(wsUrl);

    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      debug: () => {},

      onConnect: () => {
        // Subscribe riêng từng user theo accountId
        client.subscribe(`/topic/notifications/${account.accountId}`, (msg) => {
          try {
            const data = JSON.parse(msg.body || "{}");

            if (data.type === "NEW_NOTIFICATION") {
              // Lắc chuông
              if (bellRef.current) {
                bellRef.current.classList.add("bell-shake");
                setTimeout(() => {
                  bellRef.current &&
                    bellRef.current.classList.remove("bell-shake");
                }, 700);
              }

              // Toast
              showRealtimeToast(data.title, data.content);

              // Reload list + badge
              loadNotifications();

              setTimeout(() => {
                const badge = document.getElementById("noti-badge");
                badge?.classList.add("badge-pulse");
                setTimeout(() => badge?.classList.remove("badge-pulse"), 350);
              }, 80);
            }
          } catch (err) {
            console.error("Error handling WS message", err);
          }
        });
      },

      onStompError: (frame) => {
        console.error("STOMP error: ", frame.headers["message"]);
      },

      onWebSocketError: (err) => {
        console.error("WebSocket error: ", err);
      },
    });

    client.activate();
    wsClientRef.current = client;
  };

  // ===== KHỞI TẠO: LOAD LẦN ĐẦU + KẾT NỐI WS =====
  useEffect(() => {
    if (!account?.accountId) return;

    loadNotifications();
    connectWebSocket();

    return () => {
      if (wsClientRef.current) {
        wsClientRef.current.deactivate();
        wsClientRef.current = null;
      }
    };
  }, [account?.accountId]);

  // ===== CLICK ITEM =====
  const handleNotificationClick = async (n, e) => {
    const itemElem = e.currentTarget;
    if (!itemElem) return;

    const rect = itemElem.getBoundingClientRect();
    itemElem.style.setProperty("--x", `${e.clientX - rect.left}px`);
    itemElem.style.setProperty("--y", `${e.clientY - rect.top}px`);

    itemElem.classList.add("item-open-highlight");
    setTimeout(() => {
      itemElem.classList.remove("item-open-highlight");
    }, 450);

    setSelectedNotification(n);

    setTimeout(() => {
      setShowModal(true);
    }, 80);

    if (!n.isRead) {
      try {
        await markAsRead(n.recipientId);

        setNotifications((prev) =>
          prev.map((x) =>
            x.recipientId === n.recipientId ? { ...x, isRead: true } : x
          )
        );
        setUnread((prev) => (prev > 0 ? prev - 1 : 0));
      } catch (err) {
        showError("Không thể đánh dấu đã đọc!");
      }
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setShowDropdown(true);
  };

  return (
    <>
      <div className="position-relative" ref={dropdownRef}>
        {/* BELL */}
        <button
          ref={bellRef}
          className="btn position-relative"
          onClick={() => setShowDropdown(!showDropdown)}
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "50%",
            background: "white",
            boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          }}
        >
          <i className="bi bi-bell-fill text-danger fs-5"></i>

          {unread > 0 && (
            <span
              id="noti-badge"
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            >
              {unread}
            </span>
          )}
        </button>

        {/* DROPDOWN */}
        {showDropdown && (
          <div className="notification-dropdown">
            <div className="dropdown-header">Thông báo</div>

            <div className="notification-wrapper">
              {notifications.length === 0 ? (
                <div className="p-3 text-muted">Không có thông báo nào.</div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.recipientId}
                    className={`notification-item-fb ${
                      item.isRead
                        ? "notification-item-read read-animate"
                        : "notification-item-unread"
                    }`}
                    onClick={(e) => handleNotificationClick(item, e)}
                  >
                    <div className="notification-avatar">
                      {item.title?.[0]?.toUpperCase()}
                    </div>

                    <div className="notification-text">
                      <div className="notification-title">
                        {item.title}
                        {item.isRead && (
                          <span className="text-success fw-semibold ms-1">
                            (Đã đọc)
                          </span>
                        )}
                        {!item.isRead && (
                          <span className="badge bg-danger ms-2">Chưa đọc</span>
                        )}
                      </div>

                      {/* KHÔNG HIỆN NỘI DUNG TRONG DROPDOWN */}

                      <div className="notification-time">
                        {item.createdAt.replace("T", " ").slice(0, 16)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div
              className="notification-footer"
              onClick={() => {
                setShowDropdown(false);
                window.location.href = "/notifications";
              }}
            >
              Xem tất cả thông báo
            </div>
          </div>
        )}
      </div>

      {/* Toast */}
      <RealtimeToast
        show={toast.show}
        title={toast.title}
        content={toast.content}
        onClose={handleToastClose}
      />

      {/* MODAL */}
      <Modal
        show={showModal}
        onHide={closeModal}
        centered
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton onClick={closeModal}>
          <Modal.Title>
            {selectedNotification?.title}
            {selectedNotification?.isRead && (
              <span className="text-success fw-semibold ms-1">(Đã đọc)</span>
            )}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p className="modal-text">{selectedNotification?.content}</p>
          <small className="text-muted">
            {selectedNotification?.createdAt?.replace("T", " ").slice(0, 16)}
          </small>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Đóng
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default NotificationBell;
