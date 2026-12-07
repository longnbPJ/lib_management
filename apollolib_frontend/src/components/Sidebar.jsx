import React, { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { IoSettingsSharp } from "react-icons/io5";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import {
  FaSignInAlt,
  FaUserPlus,
  FaBars,
  FaUsers,
  FaBook,
  FaBell,
  FaPenFancy,
} from "react-icons/fa";

// ICONS CHO LIBRARIAN MENU (bộ bạn chọn)
import {
  FaBookOpen,
  FaTags,
  FaNewspaper,
  FaHandshake,
  FaPercent,
  FaStarHalfAlt,
  FaClipboardList,
  FaChartPie,
} from "react-icons/fa";
import { AuthContext } from "../api/AuthProvider";

function Sidebar({ collapsed, setCollapsed }) {
  const { account } = useContext(AuthContext);
  const location = useLocation();

  // thay openNotify bằng openMenu (lưu label menu cha đang mở)
  const [openMenu, setOpenMenu] = useState(null);

  if (account === undefined) return null;

  const role = account?.role?.roleName?.toLowerCase() || "guest";
  const headerHeight = 56;

  const roleMenus = {
    admin: [
      {
        path: "/admin/accounts",
        label: "Quản lý người dùng",
        icon: <FaUsers />,
      },
      {
        label: "Cài đặt hệ thống",
        icon: <IoSettingsSharp />,
        children: [
          {
            path: "/admin/settings",
            label: "Cấu hình mượn sách",
            icon: <FaBook />,
          },
        ],
      },
      {
        label: "Quản lý thông báo",
        icon: <FaBell />,
        children: [
          {
            path: "/admin/notifications/send",
            label: "Gửi thông báo",
            icon: <FaBell />,
          },
          {
            path: "/admin/notifications/history",
            label: "Lịch sử thông báo",
            icon: <FaBell />,
          },
        ],
      },
    ],

    librarian: [
      {
        path: "/librarian/books",
        label: "Quản lý sách",
        icon: <FaBookOpen />, // hợp lý hơn FaBook
      },

      {
        path: "/librarian/categories",
        label: "Quản lý thể loại",
        icon: <FaTags />, // tượng trưng cho danh mục / tag
      },

      {
        path: "/librarian/blogs",
        label: "Quản lý blogs",
        icon: <FaNewspaper />, // icon bài viết, hợp hơn FaPenFancy
      },

      {
        path: "/librarian/borrow",
        label: "Mượn/mua offline",
        icon: <FaHandshake />, // tượng trưng cho giao dịch trực tiếp
      },

      {
        path: "/librarian/promotions",
        label: "Quản lý khuyến mãi",
        icon: <FaPercent />, // icon discount
      },

      {
        path: "/notifications",
        label: "Thông báo",
        icon: <FaBell />,
      },

      {
        path: "/librarian/review-manager",
        label: "Quản lý Review",
        icon: <FaStarHalfAlt />, // tượng trưng review/rating
      },

      {
        path: "/librarian/borrow-request",
        label: "Quản lý mượn",
        icon: <FaClipboardList />, // task/list manager
      },

      {
        path: "/librarian/stats",
        label: "Thống kê mượn sách",
        icon: <FaChartPie />, // trực quan hơn chart bar
      },
    ],

    reader: [
      { path: "/books", label: "Danh sách sách", icon: <FaBook /> },
      { path: "/blogs", label: "Blogs", icon: <FaPenFancy /> },
      { path: "/notifications", label: "Thông báo", icon: <FaBell /> },
    ],

    guest: [
      { path: "/login", label: "Đăng nhập", icon: <FaSignInAlt /> },
      { path: "/register", label: "Đăng ký", icon: <FaUserPlus /> },
      { path: "/blogs", label: "Blogs", icon: <FaPenFancy /> },
    ],
  };

  const menuItems = roleMenus[role] || [];

  return (
    <div
      className={`bg-dark text-white position-fixed d-flex flex-column shadow`}
      style={{
        top: headerHeight,
        left: 0,
        width: collapsed ? "80px" : "220px",
        height: `calc(100% - ${headerHeight}px)`,
        transition: "width 0.3s ease",
        zIndex: 999,
      }}
    >
      <div className="p-2 border-bottom d-flex justify-content-between align-items-center">
        {!collapsed && (
          <span className="fw-bold text-uppercase text-white-50 small">
            {role}
          </span>
        )}
        <Button
          variant="outline-light"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="d-flex align-items-center justify-content-center"
          style={{ width: "32px", height: "32px" }}
        >
          <FaBars />
        </Button>
      </div>

      <nav className="flex-grow-1 p-2">
        <ul className="list-unstyled mb-0">
          {menuItems.map((item, index) => {
            if (item.children) {
              const isOpen = openMenu === item.label;

              return (
                <li key={index} className="mb-1">
                  <div
                    className="d-flex align-items-center rounded px-2 py-2 text-white-50"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      setOpenMenu(isOpen ? null : item.label)
                    }
                  >
                    <span
                      className="d-flex justify-content-center align-items-center"
                      style={{ fontSize: "1.2rem", width: "30px" }}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="ms-2" style={{ fontSize: "0.95rem" }}>
                        {item.label}
                      </span>
                    )}
                  </div>

                  {isOpen && !collapsed && (
                    <ul className="list-unstyled ms-4 mt-2">
                      {item.children.map((child, subIndex) => {
                        const isActive = location.pathname === child.path;
                        return (
                          <li key={subIndex} className="mb-1">
                            <Link
                              to={child.path}
                              className={`d-flex align-items-center rounded px-2 py-2 text-decoration-none ${isActive
                                ? "bg-danger text-white fw-semibold"
                                : "text-white-50"
                                }`}
                            >
                              <span style={{ width: "24px" }}>
                                {child.icon}
                              </span>
                              <span
                                className="ms-2"
                                style={{ fontSize: "0.9rem" }}
                              >
                                {child.label}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            }

            const isActive = location.pathname === item.path;
            return (
              <li key={index} className="mb-1">
                <OverlayTrigger
                  placement="right"
                  overlay={
                    collapsed ? (
                      <Tooltip id={`tooltip-${index}`}>{item.label}</Tooltip>
                    ) : (
                      <></>
                    )
                  }
                >
                  <Link
                    to={item.path}
                    className={`d-flex align-items-center rounded px-2 py-2 text-decoration-none ${isActive
                      ? "bg-danger text-white fw-semibold"
                      : "text-white-50"
                      }`}
                    style={{
                      transition: "background-color 0.2s, color 0.2s",
                    }}
                  >
                    <span
                      className="d-flex justify-content-center align-items-center"
                      style={{ fontSize: "1.2rem", width: "30px" }}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="ms-2" style={{ fontSize: "0.95rem" }}>
                        {item.label}
                      </span>
                    )}
                  </Link>
                </OverlayTrigger>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export default Sidebar;
