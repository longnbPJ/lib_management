import React, { useContext, useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../api/AuthProvider";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../styles/Header.css";
import { showSuccess } from "../components/Alert";
import WishlistSidebar from "../components/WishListSidebar";
import NotificationBell from "../components/NotificationBell";

function Header() {
  const { account, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const dropdownRef = useRef(null);

  const [showWishlist, setShowWishlist] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  // Lấy role và chuẩn hóa
  const rawRoleName =
    account?.roleName ||
    account?.role?.roleName ||
    account?.role?.name ||
    account?.role;
  const normalizedRole =
    typeof rawRoleName === "string" ? rawRoleName.toLowerCase() : "";

  // Chỉ hiển thị chuông cho READER và LIBRARIAN
  const showBell =
    normalizedRole === "reader" || normalizedRole === "librarian";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header
        className="header px-4 d-flex justify-content-between align-items-center shadow-sm"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "56px",
          width: "100%",
          zIndex: 1000,
        }}
      >
        {/* Logo */}
        <h5
          className="fw-bold text-white mb-0 d-flex align-items-center"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          <i className="bi bi-book-half text-danger me-2 fs-4"></i> Apollo Lib
        </h5>

        <div className="d-flex align-items-center gap-3" ref={dropdownRef}>
          {/* Chuông thông báo – chỉ cho READER & LIBRARIAN */}
          {account && showBell && <NotificationBell />}

          {/* Avatar & menu */}
          {account ? (
            <>
              <img
                src={
                  account?.avatar ||
                  "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt="avatar"
                className="rounded-circle border border-light"
                style={{
                  width: "38px",
                  height: "38px",
                  cursor: "pointer",
                  objectFit: "cover",
                }}
                onClick={() => setShowMenu(!showMenu)}
              />
              {showMenu && (
                <div className="dropdown-menu-custom shadow">
                  <div className="px-3 py-2 border-bottom">
                    <span className="fw-semibold text-dark">
                      {account.userName || account.name}
                    </span>
                  </div>
                  <button
                    className="dropdown-item-custom"
                    onClick={() => {
                      setShowMenu(false);
                      navigate("/profile");
                    }}
                  >
                    <i className="bi bi-person me-2 text-primary"></i> Xem hồ sơ
                  </button>
                  <button
                    className="dropdown-item-custom text-danger"
                    onClick={() => {
                      showSuccess("Đăng xuất thành công!");
                      logout();
                      navigate("/");
                    }}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i> Đăng xuất
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="btn btn-sm btn-danger rounded-pill px-3"
            >
              <i className="bi bi-box-arrow-in-right me-1"></i>
              Đăng nhập
            </button>
          )}
        </div>
      </header>

      <WishlistSidebar
        show={showWishlist}
        onClose={() => setShowWishlist(false)}
      />
    </>
  );
}

export default Header;
