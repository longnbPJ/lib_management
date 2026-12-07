import React, { useContext, useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../styles/HeaderHome.css";
import Cart from "../components/Cart";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../api/AuthProvider";
import { wishlistApi } from "../api/wishlistApi";
import WishlistSidebar from "../components/WishListSidebar";



import { showSuccess, showError } from "../components/Alert";


//  Thêm Chuông
import NotificationBell from "../components/NotificationBell";
import api from "../api/axios";

function HeaderHome() {
  const [showCart, setShowCart] = useState(false);
  const [showMenu, setShowMenu] = useState(false);


  const [cartCount, setCartCount] = useState(0);

  const [showWishlist, setShowWishlist] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  const dropdownRef = useRef(null);
  const { account, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // ===== Check active route =====
  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/" ? "active" : "";
    }
    return location.pathname.startsWith(path) ? "active" : "";
  };

  const loadWishlist = async () => {
    if (!account) return;
    try {
      const res = await wishlistApi.getByAccount(account.accountId);
      setWishlist(res.data);
    } catch {
      showError("Không thể tải danh sách yêu thích!");
    }
  };


  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  //  Tự động load danh sách khi mở wishlist
  useEffect(() => {
    if (account) loadWishlist();
  }, [account]);

  useEffect(() => {
    if (account) fetchCartCount();

    // Lắng nghe khi có sự kiện "cartUpdated"
    const handleCartUpdated = () => {
      fetchCartCount();
    };

    window.addEventListener("cartUpdated", handleCartUpdated);

    // Cleanup
    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdated);
    };
  }, [account]);

  // ===== Fetch số lượng giỏ hàng =====
  const fetchCartCount = async () => {
    try {
      if (account) {
        // Người dùng đã đăng nhập => lấy từ DB
        const res = await api.get(
          `/cart/${account.accountId}`
        );
        const items = res.data.result?.items || [];
        setCartCount(items.length);
      } else {
        // Người dùng chưa đăng nhập => lấy từ localStorage
        const guestCart = JSON.parse(
          localStorage.getItem("guest_cart") || "[]"
        );
        setCartCount(guestCart.length);
      }
    } catch (err) {
      console.error("Lỗi khi tải giỏ hàng:", err);
    }
  };

  // ===== Cập nhật lại khi login, logout, hoặc mở giỏ =====
  useEffect(() => {
    fetchCartCount();
  }, [account, showCart]);

  // ===== Theo dõi localStorage khi chưa login =====
  useEffect(() => {
    if (account) return; // Nếu đã login thì không cần

    const handleStorageChange = (event) => {
      if (event.key === "guest_cart") {
        const guestCart = JSON.parse(
          localStorage.getItem("guest_cart") || "[]"
        );
        setCartCount(guestCart.length);
      }
    };

    window.addEventListener("storage", handleStorageChange);

    // Cập nhật ngay khi vào
    fetchCartCount();

    return () => window.removeEventListener("storage", handleStorageChange);
  }, [account]);

  // ===== Gọi fetch khi login hoặc mở giỏ =====
  useEffect(() => {
    if (account) fetchCartCount();
  }, [account, showCart]);

  // ===== Nhận callback từ Cart khi xóa item =====
  const handleCartUpdate = () => {
    fetchCartCount();
  };

  useEffect(() => {
    const handleWishlistUpdated = () => {
      loadWishlist();
    };

    window.addEventListener("wishlistUpdated", handleWishlistUpdated);

    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdated);
    };
  }, [account]);


  return (
    <>
      {/* ==== NAVBAR ==== */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white fixed-top shadow-sm header-home">
        <div className="container">
          <h5
            className="navbar-brand fw-bold text-danger fs-3 mb-0"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/")}
          >
            <i className="bi bi-book-half me-2"></i>Apollo Lib
          </h5>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className="collapse navbar-collapse justify-content-center"
            id="navbarNav"
          >
            <ul className="navbar-nav gap-3 fw-semibold">
              <li className="nav-item">
                <Link className={`nav-link ${isActive("/")}`} to="/">
                  Trang chủ
                </Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${isActive("/about")}`} to="/about">
                  Giới thiệu
                </Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${isActive("/blogs")}`} to="/blogs">
                  Bài viết
                </Link>
              </li>
            </ul>
          </div>

          {/* Right side */}
          <div
            className="d-flex align-items-center gap-3 position-relative"
            ref={dropdownRef}
          >
            {account ? (
              <>
                <img
                  src={
                    account.avatar
                      ? account?.avatar
                      : "https://cdn-icons-png.flaticon.com/512/149/149071.png"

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
                      <i className="bi bi-person me-2 text-primary"></i> Hồ sơ
                    </button>
                    {/* <button
  className="dropdown-item-custom"
  onClick={() => {
    setShowMenu(false);
    navigate("/borrowed");   // trang bạn đã tạo
  }}
>
  <i className="bi bi-book me-2 text-warning"></i> Sách đang mượn
</button> */}

                    {account.role.roleName.toLowerCase() === "librarian" && (
                      <button
                        className="dropdown-item-custom"
                        onClick={() => {
                          setShowMenu(false);
                          navigate("/librarian/books");
                        }}
                      >
                        <i className="bi bi-speedometer2 me-2 text-danger"></i>{" "}
                        Quản lý thư viện
                      </button>
                    )}
                    {account.role.roleName.toLowerCase() === "admin" && (
                      <button
                        className="dropdown-item-custom"
                        onClick={() => {
                          setShowMenu(false);
                          navigate("/admin/accounts");
                        }}
                      >
                        <i className="bi bi-speedometer2 me-2 text-danger"></i>{" "}
                        Quản lý hệ thống
                      </button>
                    )}
                    <button
                      className="dropdown-item-custom text-danger"
                      onClick={() => {
                        logout();
                        showSuccess("Đăng xuất thành công!");
                        navigate("/");
                      }}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i> Đăng xuất
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-danger rounded-pill px-3"
                  style={{ textDecoration: "none" }}
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="btn btn-danger rounded-pill px-3"
                  style={{ textDecoration: "none" }}
                >
                  Đăng ký
                </Link>
              </>
            )}

            {/* CHUÔNG — Chỉ hiện nếu đã login */}
            {account && account.role.roleName !== "admin" && <NotificationBell />}
            {/*  Wishlist button  */}
            {account && (
              <button
                className="btn btn-danger rounded-circle position-relative wishlist-btn"
                onClick={() => setShowWishlist(true)}
                style={{
                  width: "42px",
                  height: "42px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 6px rgba(220,53,69,0.4)",
                }}
              >
                <i className="bi bi-heart-fill fs-5 text-white"></i>
                {wishlist.length > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-light text-danger">
                    {wishlist.length}
                  </span>
                )}
              </button>
            )}

            <button
              className="btn btn-light position-relative cart-btn"
              onClick={() => setShowCart(true)}
            >
              <i className="bi bi-cart3 fs-5 text-danger"></i>
              {cartCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>


      {/* Giỏ hàng */}
      <Cart
        show={showCart}
        onClose={() => setShowCart(false)}
        onCartUpdate={handleCartUpdate} //  callback để cập nhật lại số lượng
      />
      {/* Sidebar Wishlist  */}
      <WishlistSidebar
        show={showWishlist}
        onClose={() => setShowWishlist(false)}
      />


      <Cart show={showCart} onClose={() => setShowCart(false)} />
    </>
  );
}

export default HeaderHome;
