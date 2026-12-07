import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Footer from "../../components/Footer";
import HeaderHome from "../../components/HederHome";
import axios from "axios";
import { showSuccess, showError, showWarning } from "../../components/Alert";
import Cart from "../../components/Cart";
import { AuthContext } from "../../api/AuthProvider";
import api from "../../api/axios";
import { backendAssetUrl } from "../../config/endpoints";

import {
  getMyReview,
  canReview as canReviewApi,
  createReview,
  updateReview,
} from "../../api/reviewApi";

const BookDetail = () => {
  // Modal báo cáo review
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [selectedReportType, setSelectedReportType] = useState("");
  const [reportingReview, setReportingReview] = useState(null);

  const navigate = useNavigate();
  const { id } = useParams();
  const { account } = useContext(AuthContext);

  const [book, setBook] = useState(null);
  const [copyStats, setCopyStats] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [setting, setSetting] = useState(null);

  // STATE CHO REVIEW
  const [reviews, setReviews] = useState([]);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewTotalPages, setReviewTotalPages] = useState(0);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const [myReview, setMyReview] = useState(null);
  const [canReview, setCanReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, content: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reportedReviewIds, setReportedReviewIds] = useState([]);

  useEffect(() => {
    fetchSetting();
  }, []);

  useEffect(() => {
    api
      .get(`/books/${id}`)
      .then((res) => setBook(res.data))
      .catch((err) => console.error("Lỗi khi tải chi tiết sách:", err));
  }, [id]);

  const fetchSetting = async () => {
    try {
      const res = await api.get("/settings/latest");
      setSetting(res.data);
    } catch (err) {
      console.error("Không tải được setting!");
    }
  };

  useEffect(() => {
    if (book?.bookId) {
      api
        .get(`/bookcopys/condition-stats/${book.bookId}`)
        .then((res) => setCopyStats(res.data.result || []))
        .catch((err) => console.error("Lỗi khi tải thống kê bản sao:", err));
    }
  }, [book]);

  const renderStars = (rating = 0) => {
    const stars = [];
    const numRating = Number(rating) || 0;
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i
          key={i}
          className={`bi ${
            i <= numRating ? "bi-star-fill text-warning" : "bi-star text-warning"
          }`}
        ></i>
      );
    }
    return stars;
  };

  const loadReviews = async (page = 0) => {
    if (!book?.bookId) return;

    setLoadingReviews(true);
    try {
      const res = await api.get(`/reviews/books/${book.bookId}/reviews`, {
        params: { page, size: 5 },
      });
      const data = res.data;
      const pageInfo = data.page || {};

      setReviews(data.content || []);
      setReviewPage(pageInfo.number || 0);
      setReviewTotalPages(pageInfo.totalPages || 0);
    } catch (err) {
      const status = err.response?.status;
      console.error("Lỗi khi tải review:", err);

      if (status === 401 || status === 400 || status === 403) {
        setReviews([]);
      } else {
        setReviews([]);
      }
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (!book?.bookId) return;

    loadReviews(reviewPage);

    if (!account) {
      setMyReview(null);
      setCanReview(false);
      return;
    }

    const fetchMyReview = async () => {
      try {
        const [myRes, canRes] = await Promise.all([
          getMyReview(book.bookId),
          canReviewApi(book.bookId),
        ]);

        const my = myRes.data || null;
        setMyReview(my);
        setCanReview(canRes.data === true);

        if (my) {
          setReviewForm({
            rating: my.rating,
            content: my.content || "",
          });
          setShowReviewForm(false);
        } else {
          setReviewForm({ rating: 5, content: "" });
          setShowReviewForm(false);
        }
      } catch (err) {
        console.error("Lỗi khi tải review của bạn:", err);
      }
    };

    fetchMyReview();
  }, [book, account, reviewPage]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!account) {
      showWarning("Vui lòng đăng nhập để đánh giá");
      return;
    }
    if (!reviewForm.rating || !reviewForm.content.trim()) {
      showWarning("Vui lòng nhập đầy đủ số sao và nội dung");
      return;
    }

    setSubmittingReview(true);
    try {
      let res;
      if (!myReview) {
        res = await createReview({
          bookId: book.bookId,
          rating: reviewForm.rating,
          content: reviewForm.content.trim(),
        });
        showSuccess("Đã gửi review");
      } else {
        if (!myReview.editable) {
          showWarning("Bạn chỉ được chỉnh sửa review một lần duy nhất.");
          setShowReviewForm(false);
          return;
        }
        res = await updateReview({
          reviewId: myReview.reviewId,
          rating: reviewForm.rating,
          content: reviewForm.content.trim(),
        });
        showSuccess("Đã cập nhật review");
      }

      const newMy = res.data;
      setMyReview(newMy);
      setShowReviewForm(false);
      await loadReviews(reviewPage);
    } catch (err) {
      const msg = err.response?.data?.message || "Không thể gửi review";
      showError(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const openReportModal = (review) => {
    if (!account) {
      showWarning("Vui lòng đăng nhập để báo cáo review");
      return;
    }
    if (myReview && myReview.reviewId === review.reviewId) {
      showWarning("Bạn không thể báo cáo review của chính mình");
      return;
    }
    if (reportedReviewIds.includes(review.reviewId)) {
      showWarning("Bạn đã báo cáo review này rồi.");
      return;
    }
    setReportingReview(review);
    setSelectedReportType("");
    setReportReason("");
    setShowReportModal(true);
  };

  // GỬI BÁO CÁO REVIEW
  const handleSendReport = async () => {
    if (!selectedReportType) {
      showWarning("Vui lòng chọn lý do báo cáo");
      return;
    }

    if (selectedReportType === "Khác" && !reportReason.trim()) {
      showWarning("Vui lòng nhập lý do cụ thể");
      return;
    }

    if (!account || !account.accountId) {
      showWarning("Vui lòng đăng nhập để báo cáo");
      return;
    }

    try {
      const finalReason =
        selectedReportType === "Khác"
          ? `Khác: ${reportReason.trim()}`
          : selectedReportType;

      await api.post("/review-report", {
        reviewId: reportingReview.reviewId,
        handlerId: account.accountId,
        reason: finalReason,
      });

      setReportedReviewIds((prev) => [...prev, reportingReview.reviewId]);
      showSuccess("Đã gửi báo cáo review");
      setShowReportModal(false);
      setReportingReview(null);
      setSelectedReportType("");
      setReportReason("");
    } catch (err) {
      console.error("Lỗi khi báo cáo:", err);
      const msg = err.response?.data?.message || "Không thể báo cáo review này";
      showError(msg);
    }
  };

  const handleAddToCart = async (condition, price) => {
    const selectedCondition = parseInt(condition);
    const localCart = JSON.parse(localStorage.getItem("guest_cart") || "[]");

    const copyIdsInCart = localCart
      .filter(
        (i) => i.bookId === book.bookId && i.condition === selectedCondition
      )
      .map((i) => i.copyId);

    if (!account) {
      try {
        const res = await api.get(
          "/cart/guest/check-copy",
          {
            params: {
              bookId: book.bookId,
              condition: selectedCondition,
              excludeIds: copyIdsInCart.join(","),
            },
          }
        );

        const copy = res.data;
        if (!copy.bookCopyId) {
          showWarning("Không còn bản copy khả dụng!");
          return;
        }

        localCart.push({
          bookId: book.bookId,
          bookName: book.bookName,
          image: book.image,
          condition: selectedCondition,
          copyId: copy.bookCopyId,
          market_price:book.marketPrice,
          quantity: 1,
        });

        localStorage.setItem("guest_cart", JSON.stringify(localCart));
        window.dispatchEvent(new Event("cartUpdated"));
        setShowCart(true);
        showSuccess("Đã thêm vào giỏ hàng!");
      } catch (err) {
        showWarning("Không còn bản sao khả dụng!");
      }

      return;
    }

    try {
      await api.post("/cart/add", {
        accountId: account.accountId,
        bookId: book.bookId,
        condition: selectedCondition,
      });

      showSuccess("Thêm vào giỏ hàng thành công!");
      window.dispatchEvent(new Event("cartUpdated"));
      setShowCart(true);
    } catch (err) {
      showError("Không thể thêm vào giỏ hàng!");
      const errorMsg = err.response?.data?.message;
      showWarning(errorMsg);
    }
  };

  if (!book) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-3 fw-semibold text-secondary">Đang tải sách...</p>
        </div>
      </div>
    );
  }

  const descMap = {
    "100%": "Sách mới tinh, còn nguyên seal.",
    "90%": "Sách rất mới, chỉ mở nhẹ.",
    "80%": "Đọc vài lần, giấy hơi vàng.",
    "70%": "Bìa có thể mòn nhẹ.",
    "60%": "Sách cũ vừa phải, đọc tốt.",
    "50%": "Cũ rõ, có thể nhàu hoặc ố.",
  };

  // ========= THỐNG KÊ SAO =========
  const totalReviews = reviews.length;

  // Các review được tính vào thống kê sao: loại bỏ review bị ẩn
  const statsReviews = reviews.filter((r) => r.status !== "HIDDEN");

  const statsCount = statsReviews.length;
  const avgRatingRaw =
    statsCount > 0
      ? statsReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / statsCount
      : 0;
  const avgRating = avgRatingRaw.toFixed(1);

  const starOrder = [5, 4, 3, 2, 1];
  const starCounts = starOrder.map(
    (star) => statsReviews.filter((r) => r.rating === star).length
  );
  const maxStarCount = Math.max(...starCounts, 1);

  // Sắp xếp review: mới nhất lên trên (tất cả, cả ẩn lẫn không)
  const sortedReviews = [...reviews].sort((a, b) => {
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tB - tA;
  });

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <HeaderHome />
      <section className="container flex-grow-1 py-5 mt-4">
        <button
          className="btn btn-outline-secondary mb-4 fw-semibold"
          onClick={() => navigate("/")}
        >
          <i className="bi bi-arrow-left me-2"></i>Quay lại
        </button>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="shadow-sm rounded overflow-hidden bg-white position-relative">
              <img
                src={
                  book.image
                    ? book.image.startsWith("http")
                      ? book.image
                      : backendAssetUrl(book.image)
                    : "https://via.placeholder.com/480x640?text=No+Image"
                }
                alt={book.bookName}
                className="img-fluid w-100"
                style={{ objectFit: "cover", height: "480px" }}
              />
              <span className="badge bg-danger position-absolute top-0 start-0 m-2 fs-6 px-3 py-2">
                HOT
              </span>
            </div>
          </div>

          <div className="col-md-8">
            <h2 className="fw-bold text-dark mb-3 border-bottom pb-2">
              {book.bookName}
            </h2>

            <div className="d-flex flex-wrap align-items-center text-muted mb-3 gap-3">
              <span>
                <i className="bi bi-person text-primary me-2"></i>
                Tác giả: <strong>{book.author}</strong>
              </span>
              <span>
                <i className="bi bi-calendar3 text-info me-2"></i>
                Xuất bản: <strong>{book.publicYear}</strong>
              </span>
            </div>

            <div className="mb-4">
              <h6 className="fw-semibold text-dark mb-2">
                <i className="bi bi-bookmark text-success me-2"></i>Thể loại:
              </h6>
              {book.categories?.length ? (
                <ul className="list-inline mb-0">
                  {book.categories.map((c) => (
                    <li key={c.categoryId} className="list-inline-item mb-2">
                      <span className="badge text-bg-success rounded-pill px-3 py-2 fw-semibold">
                        {c.categoryName}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted fst-italic">Không có thể loại</p>
              )}
            </div>

            <div
              className="p-3 rounded-4 mb-4"
              style={{
                background: "#faf6f1",
                borderLeft: "4px solid #d2b48c",
                lineHeight: "1.7",
              }}
            >
              <h6 className="fw-semibold mb-2">
                <i className="bi bi-journal-text me-2"></i>Mô tả
              </h6>
              <p className="text-secondary mb-0">{book.description}</p>
            </div>

            <div className="mt-4">
              <h5 className="fw-semibold mb-3 text-dark">
                <i className="bi bi-box-seam me-2 text-danger"></i>
                Các bản sao:
              </h5>

              <div className="row g-3">
                {copyStats.length === 0 ? (
                  <p className="text-muted fst-italic">Chưa có bản sao nào</p>
                ) : (
                  copyStats.map((stat, i) => (
                    <div key={i} className="col-lg-4 col-md-6 mb-4">
                      <div
                        className="card text-center border-0 shadow-sm h-100 position-relative"
                        style={{
                          overflow: "hidden",
                          transition: "all 0.3s ease",
                          cursor: "pointer",
                          borderRadius: "14px",
                          padding: "10px 0",
                          backgroundColor:
                            stat.condition === "100%"
                              ? "#ffeaea"
                              : stat.condition === "90%"
                              ? "#e6f0ff"
                              : stat.condition === "80%"
                              ? "#e9ffe6"
                              : stat.condition === "70%"
                              ? "#fffbe6"
                              : stat.condition === "60%"
                              ? "#f2f2f2"
                              : "#f9f9f9",
                        }}
                        onMouseEnter={(e) => {
                          const btn =
                            e.currentTarget.querySelector(".add-to-cart-btn");
                          if (btn) {
                            btn.style.opacity = "1";
                            btn.style.transform =
                              "translate(-50%, -50%) scale(1)";
                          }
                          e.currentTarget.style.transform = "translateY(-5px)";
                          e.currentTarget.style.boxShadow =
                            "0 6px 20px rgba(0,0,0,0.15)";
                        }}
                        onMouseLeave={(e) => {
                          const btn =
                            e.currentTarget.querySelector(".add-to-cart-btn");
                          if (btn) {
                            btn.style.opacity = "0";
                            btn.style.transform =
                              "translate(-50%, -50%) scale(0.9)";
                          }
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow =
                            "0 3px 8px rgba(0,0,0,0.1)";
                        }}
                      >
                        <div className="card-body py-3 d-flex flex-column justify-content-center align-items-center">
                          <h5
                            className="fw-bold mb-2"
                            style={{
                              color: "#212529",
                              fontSize: "1.1rem",
                            }}
                          >
                            {stat.condition}
                          </h5>

                          <p
                            className="text-muted mb-2"
                            style={{
                              fontSize: "0.9rem",
                              fontStyle: "italic",
                              lineHeight: "1.4",
                            }}
                          >
                            {descMap[stat.condition]}
                          </p>

                          <div
                            style={{
                              backgroundColor: "white",
                              border: "1px solid #dc3545",
                              borderRadius: "8px",
                              padding: "6px 10px",
                              marginBottom: "6px",
                            }}
                          >
                            <span
                              className="fw-semibold"
                              style={{ color: "#dc3545", fontSize: "0.95rem" }}
                            >
                              {(setting?.result?.baseFee || 0).toLocaleString(
                                "vi-VN"
                              )}{" "}
                              ₫
                            </span>
                          </div>

                          <p
                            className="fw-medium text-secondary mb-0"
                            style={{
                              fontSize: "0.85rem",
                            }}
                          >
                            Còn lại: {stat.quantity}
                          </p>
                        </div>

                        <button
                          className="btn btn-danger position-absolute top-50 start-50 translate-middle add-to-cart-btn"
                          style={{
                            borderRadius: "50%",
                            width: "50px",
                            height: "50px",
                            opacity: "0",
                            transform: "translate(-50%, -50%) scale(0.9)",
                            transition:
                              "opacity 0.3s ease, transform 0.3s ease",
                            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                          }}
                          onClick={() =>
                            handleAddToCart(
                              stat.condition,
                              stat.price,
                              stat.copyId
                            )
                          }
                        >
                          <i className="bi bi-cart-plus fs-5"></i>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* KHU VỰC ĐÁNH GIÁ */}
            <div className="mt-5">
              <h5 className="fw-semibold mb-3 text-dark">
                <i className="bi bi-stars me-2 text-warning"></i>
                Đánh giá & nhận xét
              </h5>

              {/* REVIEW CỦA BẠN */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">
                    <i className="bi bi-person-check me-2"></i>
                    Đánh giá của bạn
                  </span>

                  {account &&
                    myReview &&
                    myReview.editable &&
                    myReview.status !== "HIDDEN" && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setShowReviewForm((v) => !v)}
                      >
                        Chỉnh sửa review
                      </button>
                    )}

                  {account && !myReview && canReview && (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => setShowReviewForm((v) => !v)}
                    >
                      Viết review
                    </button>
                  )}
                </div>

                <div className="card-body">
                  {!account && (
                    <p className="text-muted mb-0">
                      Đăng nhập để viết đánh giá cho cuốn sách này.
                    </p>
                  )}

                  {account && myReview && !showReviewForm && (
                    <>
                      <div className="d-flex align-items-center mb-2">
                        {renderStars(myReview.rating)}
                        <span className="ms-2 fw-semibold">
                          {myReview.rating}/5
                        </span>
                      </div>
                      <p className="mb-2">{myReview.content}</p>

                      {myReview.status === "HIDDEN" && (
                        <p className="small text-danger mb-0">
                          Review của bạn đang bị ẩn
                          {myReview.hiddenReason && (
                            <> (Lý do: {myReview.hiddenReason})</>
                          )}
                        </p>
                      )}

                      {!myReview.editable && (
                        <p className="small text-muted mb-0">
                          Bạn chỉ được chỉnh sửa review một lần. Review hiện tại
                          là lần chỉnh sửa cuối.
                        </p>
                      )}
                    </>
                  )}

                  {account && !myReview && !canReview && (
                    <p className="text-muted mb-0">
                      Bạn chỉ có thể review khi đã từng mượn cuốn sách này.
                    </p>
                  )}

                  {account && showReviewForm && (
                    <form onSubmit={handleSubmitReview}>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Đánh giá
                        </label>
                        <select
                          className="form-select"
                          value={reviewForm.rating}
                          onChange={(e) =>
                            setReviewForm((prev) => ({
                              ...prev,
                              rating: Number(e.target.value),
                            }))
                          }
                        >
                          <option value={5}>5 sao - Tuyệt vời</option>
                          <option value={4}>4 sao - Tốt</option>
                          <option value={3}>3 sao - Bình thường</option>
                          <option value={2}>2 sao - Tệ</option>
                          <option value={1}>1 sao - Rất tệ</option>
                        </select>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Nhận xét
                        </label>
                        <textarea
                          className="form-control"
                          rows="3"
                          value={reviewForm.content}
                          onChange={(e) =>
                            setReviewForm((prev) => ({
                              ...prev,
                              content: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submittingReview}
                      >
                        {submittingReview
                          ? "Đang lưu..."
                          : myReview
                          ? "Cập nhật review"
                          : "Gửi review"}
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* TẤT CẢ REVIEW + THỐNG KÊ SAO */}
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">
                    <i className="bi bi-chat-left-text me-2"></i>
                    Tất cả review
                  </span>
                </div>
                <div className="card-body">
                  {loadingReviews ? (
                    <div className="text-center py-3">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      ></div>
                    </div>
                  ) : (
                    <>
                      {/* THỐNG KÊ SAO - LUÔN HIỂN THỊ, CHỈ TÍNH REVIEW KHÔNG BỊ ẨN */}
                      <div className="mb-4 d-flex flex-wrap gap-4 align-items-stretch">
                        <div
                          className="d-flex flex-column justify-content-center align-items-center px-4 py-3 rounded-3"
                          style={{
                            background: "#fff7e6",
                            minWidth: "180px",
                          }}
                        >
                          <div className="d-flex align-items-baseline">
                            <span
                              className="fw-bold"
                              style={{ fontSize: "2.2rem", lineHeight: 1 }}
                            >
                              {avgRating}
                            </span>
                            <span className="ms-1 text-muted">/5</span>
                          </div>
                          <div className="mt-1">
                            {renderStars(avgRatingRaw)}
                          </div>
                          <div className="mt-2 small text-muted">
                            {statsCount} đánh giá
                          </div>
                        </div>

                        <div className="flex-grow-1">
                          {starOrder.map((star, idx) => {
                            const count = starCounts[idx];
                            const percent =
                              maxStarCount > 0
                                ? Math.round((count / maxStarCount) * 100)
                                : 0;
                            return (
                              <div
                                key={star}
                                className="d-flex align-items-center mb-1"
                              >
                                <div
                                  className="d-flex align-items-center"
                                  style={{ width: "70px" }}
                                >
                                  <span className="small me-1">{star}</span>
                                  <i className="bi bi-star-fill text-warning small"></i>
                                </div>
                                <div
                                  className="flex-grow-1 me-2"
                                  style={{
                                    height: "8px",
                                    background: "#f1f1f1",
                                    borderRadius: "999px",
                                    overflow: "hidden",
                                  }}
                                >
                                  <div
                                    style={{
                                      width: `${percent}%`,
                                      height: "100%",
                                      background:
                                        star >= 4
                                          ? "#facc15"
                                          : star === 3
                                          ? "#a3e635"
                                          : "#f97373",
                                      transition: "width 0.3s ease",
                                    }}
                                  ></div>
                                </div>
                                <div
                                  className="text-muted small"
                                  style={{ width: "60px", textAlign: "right" }}
                                >
                                  {count} lượt
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {totalReviews === 0 ? (
                        <p className="text-muted mb-0">
                          Chưa có review nào cho cuốn sách này.
                        </p>
                      ) : (
                        <>
                          {sortedReviews.map((rv) => {
                            const isMy =
                              myReview && rv.reviewId === myReview.reviewId;

                            return (
                              <div
                                key={rv.reviewId}
                                className={
                                  isMy ? "pb-3 mb-3" : "border-bottom pb-3 mb-3"
                                }
                                style={
                                  isMy
                                    ? {
                                        borderRadius: "10px",
                                        border: "1px dashed #f97316",
                                        background: "#fff7ed",
                                        padding: "12px 12px 8px 12px",
                                      }
                                    : undefined
                                }
                              >
                                <div className="d-flex justify-content-between">
                                  <div>
                                    <div className="fw-semibold">
                                      {isMy
                                        ? myReview.reviewerName ||
                                          account?.fullName ||
                                          account?.username ||
                                          "Bạn"
                                        : rv.reviewerName || "Người dùng"}{" "}
                                      {isMy && (
                                        <span
                                          className="ms-1"
                                          style={{
                                            color: "#f97316",
                                            fontWeight: 600,
                                          }}
                                        >
                                          (Bạn)
                                        </span>
                                      )}
                                    </div>
                                    <div className="d-flex align-items-center small">
                                      {renderStars(rv.rating)}
                                      <span className="ms-2 text-dark">
                                        {rv.rating}/5
                                      </span>
                                    </div>
                                  </div>

                                  {account &&
                                    !isMy &&
                                    !reportedReviewIds.includes(rv.reviewId) && (
                                      <button
                                        type="button"
                                        className="btn btn-link text-danger p-0 small"
                                        onClick={() => openReportModal(rv)}
                                      >
                                        Báo cáo
                                      </button>
                                    )}
                                </div>

                                <p className="mb-1 mt-2">{rv.content}</p>
                                {rv.createdAt && (
                                  <div className="text-muted small">
                                    {new Date(
                                      rv.createdAt
                                    ).toLocaleString("vi-VN")}
                                  </div>
                                )}

                                {rv.status === "HIDDEN" && (
                                  <div className="small text-danger mt-1">
                                    Review này đang bị ẩn
                                    {rv.hiddenReason && (
                                      <> (Lý do: {rv.hiddenReason})</>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </>
                      )}
                    </>
                  )}
                </div>

                {reviewTotalPages > 1 && (
                  <div className="card-footer bg-white border-0 d-flex justify-content-center">
                    <nav>
                      <ul className="pagination pagination-sm mb-0">
                        <li
                          className={`page-item ${
                            reviewPage === 0 ? "disabled" : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={() => loadReviews(reviewPage - 1)}
                          >
                            &laquo;
                          </button>
                        </li>
                        {[...Array(reviewTotalPages)].map((_, idx) => (
                          <li
                            key={idx}
                            className={`page-item ${
                              idx === reviewPage ? "active" : ""
                            }`}
                          >
                            <button
                              className="page-link"
                              onClick={() => loadReviews(idx)}
                            >
                              {idx + 1}
                            </button>
                          </li>
                        ))}
                        <li
                          className={`page-item ${
                            reviewPage === reviewTotalPages - 1
                              ? "disabled"
                              : ""
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={() => loadReviews(reviewPage + 1)}
                          >
                            &raquo;
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODAL BÁO CÁO */}
      {showReportModal && (
        <div
          className="modal fade show"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.5)",
            zIndex: 9999,
          }}
          tabIndex="-1"
          onClick={() => setShowReportModal(false)}
        >
          <div
            className="modal-dialog"
            style={{ maxWidth: "500px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-flag me-2"></i>
                  Báo cáo review
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowReportModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <label className="form-label fw-semibold mb-3">
                  Lý do báo cáo:
                </label>

                <div className="d-flex flex-column gap-2">
                  {[
                    "Ngôn từ không phù hợp",
                    "Nội dung độc hại",
                    "Quảng cáo / spam",
                    "Công kích cá nhân",
                    "Thông tin sai lệch",
                    "Khác",
                  ].map((reason) => (
                    <div key={reason} className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="reportReason"
                        id={`reason-${reason}`}
                        value={reason}
                        checked={selectedReportType === reason}
                        onChange={(e) => setSelectedReportType(e.target.value)}
                      />
                      <label
                        className="form-check-label"
                        htmlFor={`reason-${reason}`}
                      >
                        {reason}
                      </label>
                    </div>
                  ))}
                </div>

                {selectedReportType === "Khác" && (
                  <div className="mt-3">
                    <label className="form-label small text-muted">
                      Nhập lý do cụ thể:
                    </label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Mô tả chi tiết lý do báo cáo..."
                    />
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowReportModal(false)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleSendReport}
                >
                  <i className="bi bi-send me-1"></i>
                  Gửi báo cáo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Cart show={showCart} onClose={() => setShowCart(false)} />
      <Footer />
    </div>
  );
};

export default BookDetail;
