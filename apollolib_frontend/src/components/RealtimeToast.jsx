import React, { useEffect } from "react";
import "../styles/RealtimeToast.css";

function RealtimeToast({ show, title, content, onClose }) {

  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => onClose(), 4000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="realtime-toast shadow-lg">
      <div className="toast-header">
        <strong className="me-auto text-danger">
          <i className="bi bi-bell-fill me-2"></i>Thông báo mới
        </strong>
        <button className="btn-close" onClick={onClose}></button>
      </div>

      <div className="toast-body">
        {/* CHỈ HIỆN TIÊU ĐỀ */}
        <div className="toast-title fw-bold">{title}</div>

        {/* ẨN HOÀN TOÀN CONTENT */}
        {/* <div className="toast-content">{content}</div> */}
      </div>
    </div>
  );
}

export default RealtimeToast;
