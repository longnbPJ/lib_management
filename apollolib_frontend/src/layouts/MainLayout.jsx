import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

function MainLayout() {
  // Lưu trạng thái collapsed vào localStorage để giữ nhất quán khi refresh/login
  const [collapsed, setCollapsed] = useState(() => {
    const stored = localStorage.getItem("sidebar-collapsed");
    return stored === null ? false : stored === "true";
  });

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", collapsed);
  }, [collapsed]);

  return (
    <div className="d-flex flex-column vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        {/* Content */}
        <div
          className="p-3"
          style={{
            flex: 1,
            transition: "margin-left 0.3s",
            marginLeft: collapsed ? "80px" : "220px",
            paddingTop: "66px",
            minWidth: 0, // Đảm bảo không bị tràn khi flex
          }}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default MainLayout;
