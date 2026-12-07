import React, { useEffect, useState, useContext } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import HeaderHome from "../../components/HederHome";
import Footer from "../../components/Footer";
import { useNavigate } from "react-router-dom";
import { showSuccess, showError, showWarning } from "../../components/Alert";
import { AuthContext } from "../../api/AuthProvider";
import { wishlistApi } from "../../api/wishlistApi";
import api from "../../api/axios";

function HomePage() {
  const [books, setBooks] = useState([]);
  // const [category, setCategory] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [setting, setSetting] = useState(null);
  const [parentCategories, setParentCategories] = useState([]);
  const [childCategories, setChildCategories] = useState({});
  const [expandedParent, setExpandedParent] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(12);
  const [allBooks, setAllBooks] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [topBooks, setTopBooks] = useState([]);
  const [pageData, setPageData] = useState({
    books: [],
    currentPage: 0,
    totalPages: 0,
    totalItems: 0,
  });

  const navigate = useNavigate();
  const { account } = useContext(AuthContext);

  useEffect(() => {
    api
      .get("/category-parent")
      .then((res) => setParentCategories(res.data))
      .catch(() => showError("Không tải được thể loại cha"));
  }, []);
  const loadChildren = async (parentId) => {
    try {
      const res = await api.get(`/categories/by-parent/${parentId}`);
      setChildCategories((prev) => ({
        ...prev,
        [parentId]: res.data,
      }));
    } catch {
      showError("Không tải thể loại con");
    }
  };
  useEffect(() => {
    parentCategories.forEach((p) => loadChildren(p.parentId));
  }, [parentCategories]);
  useEffect(() => {
    api
      .get("/books/top-borrowed", { params: { limit: 6 } })
      .then((res) => setTopBooks(res.data))
      .catch(() => {});
  }, []);

  // Load wishlist khi trang mở
  useEffect(() => {
    if (account) {
      wishlistApi
        .getByAccount(account.accountId)
        .then((res) => setWishlist(res.data))
        .catch(() => {});
    }
  }, []);

  // Load wishlist khi login
  useEffect(() => {
    if (account) {
      wishlistApi
        .getByAccount(account.accountId)
        .then((res) => setWishlist(res.data))
        .catch(() => {});
    }
  }, [account]);

  // Lắng nghe sự kiện cập nhật wishlist (để HeaderHome đồng bộ)
  useEffect(() => {
    const updateWishlist = () => {
      if (account) {
        wishlistApi
          .getByAccount(account.accountId)
          .then((res) => setWishlist(res.data))
          .catch(() => {});
      }
    };

    window.addEventListener("wishlistUpdated", updateWishlist);

    return () => {
      window.removeEventListener("wishlistUpdated", updateWishlist);
    };
  }, [account]);

  // ============================
  // Fetch API
  // ============================
  const fetchPagedBooks = async () => {
    try {
      const res = await api.get("/books/page", {
        params: { page, size, keyword },
      });
      setBooks(res.data.books);
      setPageData(res.data);
    } catch {
      showError("Không tải được danh sách sách!");
    }
  };
  console.log("Book data:", books);
  useEffect(() => {
    api.get("/books/all").then((res) => setAllBooks(res.data));
  }, []);

  useEffect(() => {
    fetchPagedBooks();
  }, [page, size, keyword]);
  useEffect(() => {
    fetchSetting();
  }, []);
  const fetchSetting = async () => {
    try {
      const res = await api.get("/settings/latest");
      setSetting(res.data);
    } catch (err) {
      showError("Không thể tải giá thuê!");
    }
  };
  const toggleParent = async (parentId) => {
    if (expandedParent === parentId) {
      setExpandedParent(null);
      return;
    }

    setExpandedParent(parentId);

    if (!childCategories[parentId]) {
      try {
        const res = await api.get(`/categories/by-parent/${parentId}`);
        setChildCategories((prev) => ({
          ...prev,
          [parentId]: res.data,
        }));
      } catch {
        showError("Không tải được thể loại con");
      }
    }
  };

  // ============================
  // Lọc theo thể loại
  // ============================
  const filterByCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setPage(0);

    if (categoryId === null) {
      // Trở lại data BE phân trang bình thường
      fetchPagedBooks();
      return;
    }

    // Lọc từ allBooks (full list)
    const filtered = allBooks.filter((b) =>
      b.categories?.some((c) => c.categoryId === categoryId)
    );

    // Cập nhật pageData thủ công
    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / size);
    const start = page * size;
    const end = start + size;

    setPageData({
      books: filtered.slice(start, end),
      currentPage: page,
      totalPages: totalPages,
      totalItems: totalItems,
    });
  };
  useEffect(() => {
    if (selectedCategory !== null) {
      const filtered = allBooks.filter((b) =>
        b.categories?.some((c) => c.categoryId === selectedCategory)
      );

      const totalItems = filtered.length;
      const totalPages = Math.ceil(totalItems / size);
      const start = page * size;
      const end = start + size;

      setPageData({
        books: filtered.slice(start, end),
        currentPage: page,
        totalPages: totalPages,
        totalItems: totalItems,
      });
    }
  }, [page]);

  // ============================
  // Toggle Wishlist
  // ============================
  const handleToggleWishlist = async (book) => {
    if (!account) {
      showWarning("Vui lòng đăng nhập để thêm vào Wishlist!");
      navigate("/login");
      return;
    }

    try {
      const exists = wishlist.some((item) => item.bookId === book.bookId);

      if (exists) {
        await wishlistApi.remove(account.accountId, book.bookId);

        setWishlist((prev) =>
          prev.filter((item) => item.bookId !== book.bookId)
        );

        showSuccess(`Đã xóa "${book.bookName}" khỏi Wishlist`);
        window.dispatchEvent(new Event("wishlistUpdated"));
        return;
      }

      await wishlistApi.add({
        accountId: account.accountId,
        bookId: book.bookId,
      });

      setWishlist((prev) => [...prev, book]);

      showSuccess(`Đã thêm "${book.bookName}" vào Wishlist`);
      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (err) {
      showError("Có lỗi xảy ra khi cập nhật Wishlist!");
    }
  };

  const isBookInWishlist = (bookId) => {
    return wishlist.some((item) => item.bookId === bookId);
  };

  // ============================
  // RENDER
  // ============================
  return (
    <main>
      <HeaderHome />

      {/* ==== BANNER ==== */}
      <div
        id="homeBanner"
        className="carousel slide carousel-fade"
        style={{ marginTop: "90px" }}
        data-bs-ride="carousel"
        data-bs-interval="3000"
      >
        <div className="carousel-inner">
          {[
            {
              img: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
              title: "Thế giới sách trong tầm tay",
              desc: "Khám phá hơn 10.000 tựa sách và thuê chỉ trong vài giây.",
            },
            {
              img: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
              title: "Ưu đãi mùa thu 🍁",
              desc: "Giảm giá đến 40% cho các đầu sách hot nhất tháng này!",
            },
            {
              img: "https://images.unsplash.com/photo-1507842217343-583bb7270b66",
              title: "Đọc mọi nơi, mọi lúc 🌙",
              desc: "Truy cập Apollo Lib mọi lúc – trải nghiệm không giới hạn.",
            },
          ].map((slide, i) => (
            <div key={i} className={`carousel-item ${i === 0 ? "active" : ""}`}>
              <img
                src={slide.img}
                className="d-block w-100"
                style={{
                  height: "480px",
                  objectFit: "cover",
                  filter: "brightness(70%)",
                }}
              />
              <div className="carousel-caption">
                <h2 className="fw-bold text-light">{slide.title}</h2>
                <p>{slide.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ĐÚNG VỊ TRÍ: Nằm NGOÀI carousel-inner */}
        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#homeBanner"
          data-bs-slide="prev"
        >
          <span className="carousel-control-prev-icon"></span>
        </button>

        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#homeBanner"
          data-bs-slide="next"
        >
          <span className="carousel-control-next-icon"></span>
        </button>
      </div>

      {/* ==== TOP BORROWED ==== */}
      <section className="container my-5">
        <div
          className="border rounded-4 shadow-sm p-4 bg-white"
          style={{ position: "relative", overflow: "hidden" }}
        >
          {/* DECOR ICON BACKGROUND */}
          <i
            className="bi bi-book-half"
            style={{
              position: "absolute",
              fontSize: "120px",
              color: "rgba(255, 215, 0, 0.15)",
              top: "-15px",
              right: "-5px",
              zIndex: 0,
            }}
          ></i>

          <h4
            className="fw-bold text-dark mb-4 d-flex align-items-center"
            style={{ zIndex: 2, position: "relative" }}
          >
            <i
              className="bi bi-trophy-fill text-warning me-2"
              style={{ fontSize: "1.6rem" }}
            ></i>
            Sách được mượn nhiều nhất
          </h4>

          <div className="row g-3">
            {topBooks.slice(0, 6).map((book, index) => (
              <div key={book.bookId} className="col-lg-2 col-md-4 col-sm-6">
                <div
                  className="card border-0 shadow-sm position-relative h-100"
                  style={{
                    borderRadius: "14px",
                    cursor: "pointer",
                    transition: "0.25s",
                  }}
                  onClick={() => navigate(`/book/${book.bookId}`)}
                  onMouseEnter={(e) => {
                    const img = e.currentTarget.querySelector("img");
                    const btn =
                      e.currentTarget.querySelector(".wishlist-btn-top");
                    img.style.transform = "scale(1.06)";
                    btn.style.opacity = "1";
                    btn.style.transform = "translateY(0)";
                  }}
                  onMouseLeave={(e) => {
                    const img = e.currentTarget.querySelector("img");
                    const btn =
                      e.currentTarget.querySelector(".wishlist-btn-top");
                    img.style.transform = "scale(1)";
                    btn.style.opacity = "0";
                    btn.style.transform = "translateY(-8px)";
                  }}
                >
                  {/* RANK BADGE */}
                  <div
                    className="position-absolute top-0 start-0 m-2 px-2 py-1 fw-bold d-flex align-items-center gap-1"
                    style={{
                      background: "linear-gradient(135deg, #FFD700, #FFB100)",
                      color: "#000",
                      fontSize: "0.85rem",
                      borderRadius: "20px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.20)",
                      zIndex: 3,
                    }}
                  >
                    <i
                      className={`bi ${
                        index === 0 ? "bi-award-fill" : "bi-award"
                      }`}
                      style={{ color: "#000" }}
                    ></i>
                    #{index + 1}
                  </div>

                  {/* IMAGE + WISHLIST */}
                  <div className="position-relative overflow-hidden rounded-top">
                    <img
                      src={book.image}
                      alt={book.bookName}
                      className="card-img-top"
                      style={{
                        height: "170px",
                        objectFit: "cover",
                        borderTopLeftRadius: "14px",
                        borderTopRightRadius: "14px",
                        transition: "transform 0.4s ease",
                      }}
                    />

                    {/* WISHLIST BUTTON */}
                    <button
                      className="wishlist-btn-top position-absolute top-0 end-0 m-2"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.9)",
                        border: "none",
                        borderRadius: "50%",
                        width: "38px",
                        height: "38px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: "0",
                        transform: "translateY(-8px)",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                        zIndex: 5,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleWishlist(book);
                      }}
                    >
                      {isBookInWishlist(book.bookId) ? (
                        <i
                          className="bi bi-heart-fill"
                          style={{ color: "#D9344E", fontSize: "1.3rem" }}
                        ></i>
                      ) : (
                        <i
                          className="bi bi-heart"
                          style={{ color: "#D9344E", fontSize: "1.3rem" }}
                        ></i>
                      )}
                    </button>
                  </div>

                  {/* CONTENT */}
                  <div className="card-body text-center py-3">
                    <h6
                      className="fw-semibold text-dark"
                      style={{ minHeight: "40px" }}
                    >
                      {book.bookName}
                    </h6>
                    <p className="text-muted small mb-1">
                      <i className="bi bi-person-circle me-1"></i>
                      {book.author}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==== CATEGORY HORIZONTAL WITH COLLAPSE + ICON ==== */}
      <section className="container my-5">
        <div className="border rounded-4 shadow-sm p-4 bg-white">
          <h4 className="fw-bold text-dark mb-4">
            <i className="bi bi-tags-fill text-danger me-2"></i>Thể loại
          </h4>

          {/* ====== HÀNG NGANG THỂ LOẠI CHA ====== */}
          <div className="d-flex flex-wrap gap-3 mb-2">
            {parentCategories.map((parent) => (
              <button
                key={parent.parentId}
                className={`btn d-flex align-items-center gap-2 px-3 py-1 rounded-pill 
              ${
                expandedParent === parent.parentId
                  ? "btn-danger text-white"
                  : "btn-outline-danger"
              }`}
                data-bs-toggle="collapse"
                data-bs-target={`#cate-${parent.parentId}`}
                onClick={() => toggleParent(parent.parentId)}
              >
                {parent.parentName}
                {expandedParent === parent.parentId ? "▾" : "▸"}
              </button>
            ))}
          </div>

          {/* ====== KHỐI THỂ LOẠI CON (đóng mở từng nhóm) ====== */}
          <div id="parentCollapseContainer">
            {parentCategories.map((parent) => (
              <div
                key={parent.parentId}
                id={`cate-${parent.parentId}`}
                className={`collapse mt-2 ${
                  expandedParent === parent.parentId ? "show" : ""
                }`}
                data-bs-parent="#parentCollapseContainer"
              >
                <div className="border-start ps-3 ms-1">
                  {(childCategories[parent.parentId] || []).length === 0 ? (
                    <p className="text-muted fst-italic small">Trống</p>
                  ) : (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {childCategories[parent.parentId].map((child) => (
                        <button
                          key={child.categoryId}
                          className={`btn btn-sm rounded-pill px-3 py-1 ${
                            selectedCategory === child.categoryId
                              ? "btn-danger text-white"
                              : "btn-outline-secondary"
                          }`}
                          onClick={() => filterByCategory(child.categoryId)}
                        >
                          {child.categoryName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==== BOOK LIST ==== */}
      <section
        className="container my-5 p-4 shadow-sm border rounded-4 bg-white"
        style={{
          border: "1px solid #dee2e6",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold text-dark mb-0">
            <i className="bi bi-fire text-danger me-2"></i>Sách nổi bật
          </h4>
          <div className="input-group mb-3" style={{ maxWidth: "360px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm sách…"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0); // reset page khi search
              }}
            />
            <button className="btn btn-danger" onClick={() => setPage(0)}>
              Tìm
            </button>
          </div>

          <button
            className="btn btn-danger text-white rounded-pill px-3 py-1"
            onClick={() => filterByCategory(null)}
          >
            Tất cả
          </button>
        </div>

        <div className="row g-3">
          {pageData.books.map((book) => (
            <div
              key={book.bookId}
              className="col-xl-2 col-lg-3 col-md-4 col-sm-6"
            >
              <div
                className="card border-0 shadow-sm h-100 position-relative overflow-hidden"
                style={{
                  cursor: "pointer",
                  borderRadius: "12px",
                  transition: "all 0.3s ease",
                }}
              >
                {/* IMAGE */}
                <div
                  className="position-relative overflow-hidden rounded-top"
                  onMouseEnter={(e) => {
                    const img = e.currentTarget.querySelector("img");
                    const btn = e.currentTarget.querySelector(".wishlist-btn");
                    img.style.transform = "scale(1.06)";
                    btn.style.opacity = "1";
                    btn.style.transform = "translateY(0)";
                  }}
                  onMouseLeave={(e) => {
                    const img = e.currentTarget.querySelector("img");
                    const btn = e.currentTarget.querySelector(".wishlist-btn");
                    img.style.transform = "scale(1)";
                    btn.style.opacity = "0";
                    btn.style.transform = "translateY(-8px)";
                  }}
                >
                  <img
                    src={book.image}
                    className="card-img-top"
                    alt={book.bookName}
                    style={{
                      height: "180px",
                      objectFit: "cover",
                      width: "100%",
                      transition: "transform 0.4s ease",
                    }}
                    onClick={() => navigate(`/book/${book.bookId}`)}
                  />

                  {/* WISHLIST BUTTON */}
                  <button
                    className="wishlist-btn position-absolute top-0 end-0 m-2"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.9)",
                      border: "none",
                      borderRadius: "50%",
                      width: "38px",
                      height: "38px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: "0",
                      transform: "translateY(-8px)",
                      transition: "all 0.3s ease",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWishlist(book);
                    }}
                  >
                    {isBookInWishlist(book.bookId) ? (
                      <i
                        className="bi bi-heart-fill"
                        style={{ color: "#D9344E", fontSize: "1.3rem" }}
                      ></i>
                    ) : (
                      <i
                        className="bi bi-heart"
                        style={{ color: "#D9344E", fontSize: "1.3rem" }}
                      ></i>
                    )}
                  </button>
                </div>

                {/* CONTENT */}
                <div className="card-body text-center py-3">
                  <h6 className="fw-semibold text-dark mb-1">
                    {book.bookName}
                  </h6>
                  <p className="text-muted small mb-2">
                    Tác giả: {book.author}
                  </p>
                  <p className="mb-2 fw-bold text-danger">
                    {"Giá thuê: "}
                    {setting?.result?.baseFee.toLocaleString("vi-VN")} ₫/
                    {setting?.result?.basePeriodDays}ngày
                  </p>
                  <p className="mb-2 fw-bold text-success">
                    {"Giá bán: "}
                    {book.marketPrice.toLocaleString("vi-VN")} ₫
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Pagination */}
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              {/* Prev */}
              <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage(page - 1)}>
                  Trước
                </button>
              </li>

              {/* Page 1 */}
              <li className={`page-item ${page === 0 ? "active" : ""}`}>
                <button className="page-link" onClick={() => setPage(0)}>
                  1
                </button>
              </li>

              {/* Dots after 1 */}
              {page > 2 && (
                <li className="page-item disabled">
                  <span className="page-link">…</span>
                </li>
              )}

              {/* Middle pages: page-1, page, page+1 */}
              {Array.from({ length: pageData.totalPages }, (_, i) => i)
                .filter(
                  (i) =>
                    i !== 0 &&
                    i !== pageData.totalPages - 1 &&
                    i >= page - 1 &&
                    i <= page + 1
                )
                .map((i) => (
                  <li
                    key={i}
                    className={`page-item ${i === page ? "active" : ""}`}
                  >
                    <button className="page-link" onClick={() => setPage(i)}>
                      {i + 1}
                    </button>
                  </li>
                ))}

              {/* Dots before last */}
              {page < pageData.totalPages - 3 && (
                <li className="page-item disabled">
                  <span className="page-link">…</span>
                </li>
              )}

              {/* Last page */}
              {pageData.totalPages > 1 && (
                <li
                  className={`page-item ${
                    page === pageData.totalPages - 1 ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => setPage(pageData.totalPages - 1)}
                  >
                    {pageData.totalPages}
                  </button>
                </li>
              )}

              {/* Next */}
              <li
                className={`page-item ${
                  page === pageData.totalPages - 1 ? "disabled" : ""
                }`}
              >
                <button className="page-link" onClick={() => setPage(page + 1)}>
                  Sau
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default HomePage;
