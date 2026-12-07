import React, { useState, useEffect } from "react";
import { getReportDetail } from "../../api/librarianReviewApi";
import api from "../../api/axios";

const PAGE_SIZE = 20;

const LIBRARIAN_ID = 1;

const reviewStatusOptions = [
  { value: "", label: "Tất cả" },
  { value: "VISIBLE", label: "Hiển thị" },
  { value: "HIDDEN", label: "Bị ẩn" },
  { value: "DELETED", label: "Đã xóa" },
];

const reportStatusOptions = [
  { value: "", label: "Đang chờ xử lý" },
  { value: "pending", label: "Đang chờ xử lý" },
  { value: "resolved_clean", label: "Không vi phạm" },
  { value: "resolved_hidden", label: "Đã ẩn" },
  { value: "resolved_deleted", label: "Đã xóa" },
  { value: "IGNORED", label: "Không vi phạm (IGNORED)" },
];

// OPTIONS MỚI CHO RATING
const ratingOptions = [
  { value: "", label: "Tất cả Rating" },
  { value: "5", label: "5 sao" },
  { value: "4", label: "4 sao" },
  { value: "3", label: "3 sao" },
  { value: "2", label: "2 sao" },
  { value: "1", label: "1 sao" },
];

// COMPONENT SAO - Cập nhật dùng ký tự ★ và ☆
const StarRating = ({ rating }) => {
  const stars = [];
  const numRating = Number(rating);
  const fullStars = Math.floor(numRating);
  const totalStars = 5;
  const fullColor = "#FFD700";
  const emptyColor = "#D3D3D3";
  const fontSize = "18px";

  for (let i = 1; i <= totalStars; i++) {
    let starIcon;
    let color;

    if (i <= fullStars) {
      starIcon = "★";
      color = fullColor;
    } else {
      starIcon = "☆";
      color = emptyColor;
    }

    stars.push(
      <span key={i} style={{ color: color, fontSize: fontSize, lineHeight: 1 }}>
        {starIcon}
      </span>
    );
  }
  return <div className="d-flex align-items-center gap-1">{stars}</div>;
};

// ====================================================================
// COMPONENT MODAL NHẬP LÝ DO (ĐÃ THIẾT KẾ LẠI VÀ MỞ RỘNG KÍCH THƯỚC)
// ====================================================================
const ReasonModal = ({ show, onClose, onSubmit, isReportAction, reviewId }) => {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (show) setReason(""); // Reset lý do khi mở
  }, [show]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (reason.trim()) {
      onSubmit(reason.trim(), reviewId);
      setReason("");
      onClose();
    } else {
      alert("Vui lòng nhập lý do.");
    }
  };

  if (!show) return null;

  return (
    <div
      className="modal show d-flex align-items-center justify-content-center"
      style={{
        display: "block",
        background: "rgba(0,0,0,0.5)",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1060,
      }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content shadow-lg">
          <div className="modal-header bg-warning text-dark border-bottom-0">
            <h5 className="modal-title fw-bold">
              {isReportAction ? "Lý do ẩn Review (Report)" : "Lý do ẩn Review"}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body pt-0">
              <p className="small text-muted mt-2">
                Review ID: <strong>#{reviewId}</strong> sẽ bị ẩn khỏi người
                dùng.
              </p>
              <textarea
                className="form-control"
                rows="4"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Nhập lý do ẩn (bắt buộc)..."
                required
              ></textarea>
            </div>
            <div className="modal-footer border-top-0 pt-0">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn btn-warning text-dark fw-bold"
              >
                Xác nhận Ẩn
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
// ====================================================================

export default function LibrarianReviewManager() {
  // State quản lý Modal Chi tiết Report (Tab 2)
  const [showDetail, setShowDetail] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [reportDetail, setReportDetail] = useState(null);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [showFullHistory, setShowFullHistory] = useState(false);

  // State quản lý Modal Nội dung Review (Tab 1)
  const [showContentModal, setShowContentModal] = useState(false);
  const [modalContent, setModalContent] = useState("");

  // STATE MỚI CHO MODAL LÝ DO VÀ THÔNG BÁO
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [actionReviewId, setActionReviewId] = useState(null);
  const [actionReportId, setActionReportId] = useState(null);
  const [isReportAction, setIsReportAction] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);

  // States cho Tab 1: Tất cả reviews
  const [tab, setTab] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewTotalPages, setReviewTotalPages] = useState(0);

  // ĐÃ ĐỔI: Book ID -> Book Name
  const [reviewBookName, setReviewBookName] = useState("");

  const [reviewStatus, setReviewStatus] = useState("");
  const [loadingReviews, setLoadingReviews] = useState(false);

  // ĐÃ ĐỔI: Reviewer Query -> Reviewer Name
  const [reviewReviewerName, setReviewReviewerName] = useState("");

  const [reviewRating, setReviewRating] = useState("");

  // States cho Tab 2: Reviews bị báo cáo
  const [reported, setReported] = useState([]);
  const [reportedPage, setReportedPage] = useState(0);
  const [reportedTotalPages, setReportedTotalPages] = useState(0);
  const [reportedStatus, setReportedStatus] = useState("");
  const [loadingReported, setLoadingReported] = useState(false);

  // ====================================================================
  // HÀM HELPER VÀ CORE LOGIC
  // ====================================================================

  // Helper: lấy URL ảnh sách của review từ Tab 1, fallback sang URL BE trả cho Tab 2
  const getBookImageUrl = (reviewId, fallbackUrl) => {
    const review = reviews.find((rv) => rv.reviewId === reviewId);
    return review?.bookImageUrl || fallbackUrl || "";
  };

  // HÀM ALERT (Thay thế window.alert, có ID)
  const showAlert = (message, type = "success") => {
    setAlertMessage({ message, type });
    setTimeout(() => setAlertMessage(null), 5000);
  };

  const handleShowDetail = (reportId, includeHistory = false) => {
    setShowDetail(true);
    setDetailLoading(true);
    setSelectedReportId(reportId);
    setShowFullHistory(includeHistory);

    getReportDetail(reportId, includeHistory)
      .then((res) => setReportDetail(res.data))
      .catch(() => setReportDetail(null))
      .finally(() => setDetailLoading(false));
  };

  const toggleHistoryView = () => {
    if (!selectedReportId) return;
    const newShowHistory = !showFullHistory;
    setDetailLoading(true);
    setShowFullHistory(newShowHistory);

    getReportDetail(selectedReportId, newShowHistory)
      .then((res) => setReportDetail(res.data))
      .catch(() => setReportDetail(null))
      .finally(() => setDetailLoading(false));
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setReportDetail(null);
    setSelectedReportId(null);
    setShowFullHistory(false);
  };

  // LOGIC MODAL NỘI DUNG REVIEW (Tab 1)
  const handleShowContentDetail = (content) => {
    setModalContent(content);
    setShowContentModal(true);
  };

  const handleCloseContentDetail = () => {
    setShowContentModal(false);
    setModalContent("");
  };

  // --- LOGIC RELOAD DATA ---

  const reloadReviews = () => {
    setLoadingReviews(true);

    // SỬ DỤNG THAM SỐ API MỚI (bookName, reviewerName)
    const bookNameParam = reviewBookName.trim() || undefined;
    const reviewerNameParam = reviewReviewerName.trim() || undefined;
    const ratingParam = reviewRating ? Number(reviewRating) : undefined;

    api
      .get("/librarian/reviews", {
        params: {
          page: reviewPage,
          size: PAGE_SIZE,
          bookName: bookNameParam, // Sử dụng Tên sách
          reviewerName: reviewerNameParam, // Sử dụng Tên Reviewer
          rating: ratingParam,
          status: reviewStatus || undefined,
        },
      })
      .then((res) => {
        setReviews(res.data.content || []);
        setReviewTotalPages(res.data.totalPages || 0);
      })
      .catch(() => setReviews([]))
      .finally(() => setLoadingReviews(false));
  };

  const reloadReported = () => {
    setLoadingReported(true);
    api
      .get("/librarian/reviews/reported", {
        params: {
          includeHistory: false,
          page: reportedPage,
          size: PAGE_SIZE,
          status: reportedStatus || undefined,
        },
      })
      .then((res) => {
        setReported(res.data.content || []);
        setReportedTotalPages(res.data.totalPages || 0);
      })
      .catch(() => setReported([]))
      .finally(() => setLoadingReported(false));
  };

  // --- HÀM SUBMIT CHO MODAL LÝ DO (TAB 2) ---
  const submitReportHide = async (reason, reviewId) => {
    if (!actionReportId || !reviewId) return;

    try {
      await api.put(
        `/librarian/reviews/hideReviewFromReport/${reviewId}/${LIBRARIAN_ID}`,
        { reason }
      );
      showAlert(`Đã ẩn Review ID #${reviewId} thành công!`, "success");
      reloadReported();
    } catch (error) {
      showAlert(
        `Lỗi khi ẩn Review ID #${reviewId}: ` +
          (error.response?.data?.message || error.message),
        "danger"
      );
    } finally {
      setActionReportId(null);
      setActionReviewId(null);
      setIsReportAction(false);
    }
  };

  // --- HÀM SUBMIT CHO MODAL LÝ DO (TAB 1) ---
  const submitReviewHide = async (reason, reviewId) => {
    if (!reviewId) return;

    try {
      await api.put(`/librarian/reviews/${reviewId}/hide`, { reason });
      showAlert(`Đã ẩn Review ID #${reviewId} thành công!`, "success");
      reloadReviews();
    } catch (error) {
      showAlert(
        `Lỗi khi ẩn Review ID #${reviewId}: ` +
          (error.response?.data?.message || error.message),
        "danger"
      );
    } finally {
      setActionReviewId(null);
    }
  };

  // --- LOGIC REPORT ACTIONS (Tab 2) ---

  // Xử lý Không vi phạm (IGNORED)
  const handleResolveClean = async () => {
    if (!selectedReportId || !reportDetail?.reviewId) return;
    const reviewId = reportDetail.reviewId;
    try {
      await api.get(
        `/librarian/reviews/ingoreReport/${selectedReportId}/${LIBRARIAN_ID}`
      );
      showAlert(
        `Đã đánh dấu Review ID #${reviewId} là không vi phạm!`,
        "success"
      );
      handleCloseDetail();
      reloadReported();
    } catch (error) {
      showAlert(
        `Lỗi khi đánh dấu Review ID #${reviewId}: ` +
          (error.response?.data?.message || error.message),
        "danger"
      );
    }
  };

  // Xử lý Ẩn Review (RESOLVED_HIDDEN) - Giờ mở Modal Lý do
  const handleResolveHide = () => {
    if (!selectedReportId || !reportDetail?.reviewId) return;
    setActionReportId(selectedReportId);
    setActionReviewId(reportDetail.reviewId);
    setIsReportAction(true);
    setShowReasonModal(true);
    handleCloseDetail();
  };

  // Xử lý Xóa Review (RESOLVED_DELETED)
  const handleResolveDelete = async () => {
    if (!selectedReportId || !reportDetail?.reviewId) return;
    const reviewId = reportDetail.reviewId;
    if (!window.confirm(`Bạn có chắc muốn XÓA Review ID #${reviewId} này?`))
      return;

    try {
      await api.delete(
        `/librarian/reviews/deleteReviewByReportId/${reviewId}/${LIBRARIAN_ID}`
      );
      showAlert(`Đã xóa Review ID #${reviewId} thành công!`, "success");
      handleCloseDetail();
      reloadReported();
    } catch (error) {
      showAlert(
        `Lỗi khi xóa Review ID #${reviewId}: ` +
          (error.response?.data?.message || error.message),
        "danger"
      );
    }
  };

  // --- LOGIC REVIEW DIRECT ACTIONS (Tab 1) ---

  // Ẩn Review - Giờ mở Modal Lý do
  const handleHideReview = (reviewId) => {
    setActionReviewId(reviewId);
    setIsReportAction(false);
    setShowReasonModal(true);
  };

  // Hiện lại Review
  const handleUnhideReview = async (reviewId) => {
    try {
      await api.put(`/librarian/reviews/${reviewId}/unhide`);
      showAlert(`Đã hiện lại Review ID #${reviewId} thành công!`, "success");
      reloadReviews();
    } catch (error) {
      showAlert(
        `Lỗi khi hiện lại Review ID #${reviewId}: ` +
          (error.response?.data?.message || error.message),
        "danger"
      );
    }
  };

  // Xóa Review
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm(`Bạn có chắc muốn XÓA Review ID #${reviewId} này?`))
      return;

    try {
      await api.delete(`/librarian/reviews/${reviewId}`);
      showAlert(`Đã xóa Review ID #${reviewId} thành công!`, "success");
      reloadReviews();
    } catch (error) {
      showAlert(
        `Lỗi khi xóa Review ID #${reviewId}: ` +
          (error.response?.data?.message || error.message),
        "danger"
      );
    }
  };

  // --- LOGIC SIDE EFFECTS (Live Search) ---

  useEffect(() => {
    if (tab !== 0) {
      setReviewPage(0);
      return;
    }
    // Khi bất kỳ filter nào thay đổi, reset về trang 0
    if (reviewPage === 0) {
      reloadReviews();
    } else {
      setReviewPage(0);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    tab,
    reviewPage,
    reviewStatus,
    reviewBookName,
    reviewReviewerName,
    reviewRating,
  ]);

  useEffect(() => {
    if (tab !== 1) {
      setReportedPage(0);
      return;
    }
    reloadReported();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, reportedPage, reportedStatus]);

  // --- JSX RENDER ---

  // Chuẩn hóa trạng thái để so sánh
  const normalizedStatus = reportDetail?.status?.toLowerCase();

  // LOGIC HIỂN THỊ NÚT: Chỉ hiển thị nếu trạng thái là PENDING
  const shouldShowActionButtons =
    reportDetail && normalizedStatus === "pending";

  // Trạng thái đã kết thúc và KHÔNG CẦN hành động thêm (Hiện thông báo)
  const showResolvedMessage = reportDetail && normalizedStatus !== "pending";

  return (
    <div className="container-fluid py-4 mt-5">
      <h2 className="fw-bold mb-4">Quản lý Review</h2>

      {/* HIỂN THỊ ALERT MESSAGE */}
      {alertMessage && (
        <div
          className={`alert alert-${alertMessage.type} alert-dismissible fade show`}
          role="alert"
        >
          {alertMessage.message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setAlertMessage(null)}
          ></button>
        </div>
      )}

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 0 ? "active" : ""}`}
            onClick={() => setTab(0)}
          >
            Tất cả review
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === 1 ? "active" : ""}`}
            onClick={() => setTab(1)}
          >
            Review bị báo cáo
          </button>
        </li>
      </ul>

      {/* ------------------------------------------------------------------------------------------------ */}
      {/* TAB 1: TẤT CẢ REVIEW */}
      {tab === 0 && (
        <div>
          {/* CẬP NHẬT: THAY THẾ ID BẰNG TÊN VÀ BẬT LIVE SEARCH */}
          <div className="d-flex gap-3 mb-3 align-items-end flex-wrap">
            <div>
              <label className="form-label">Tên Sách</label>
              <input
                type="text"
                className="form-control"
                value={reviewBookName}
                onChange={(e) => setReviewBookName(e.target.value)}
                placeholder="Tìm kiếm theo Tên sách"
              />
            </div>

            {/* Bộ lọc Theo Người Review */}
            <div style={{ minWidth: "380px" }}>
              <label className="form-label">Người Review (Tên/Email)</label>
              <input
                type="text"
                className="form-control"
                value={reviewReviewerName}
                onChange={(e) => setReviewReviewerName(e.target.value)}
                placeholder="Tìm kiếm theo Tên hoặc Email"
              />
            </div>


            {/* Bộ lọc Theo Rating */}
            <div>
              <label className="form-label">Rating</label>
              <select
                className="form-select"
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
              >
                {ratingOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Trạng thái</label>
              <select
                className="form-select"
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value)}
              >
                {reviewStatusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => setReviewPage(0)}
            >
              Tìm kiếm
            </button>
          </div>
          {loadingReviews ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Đang tải...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "70px" }}>ID</th>
                    <th style={{ width: "180px" }}>Book</th>
                    <th style={{ width: "130px" }}>Người review</th>
                    <th style={{ width: "180px" }}>Email</th>
                    <th style={{ width: "120px" }}>Rating</th>
                    <th style={{ minWidth: "180px" }}>Nội dung</th>
                    <th style={{ width: "100px" }}>Trạng thái</th>
                    <th style={{ width: "170px" }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center">
                        Không có dữ liệu
                      </td>
                    </tr>
                  ) : (
                    reviews.map((r) => (
                      <tr key={r.reviewId}>
                        <td className="text-center">{r.reviewId}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={r.bookImageUrl}
                              alt="book"
                              style={{
                                width: 45,
                                height: 65,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                            <div
                              className="small"
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                lineHeight: "1.4",
                              }}
                            >
                              {r.bookName}
                            </div>
                          </div>
                        </td>
                        <td>{r.reviewerName}</td>
                        <td className="small">{r.reviewerEmail}</td>
                        <td>
                          <StarRating rating={r.rating} />
                        </td>
                        <td>
                          <div
                            style={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              lineHeight: "1.5",
                              maxHeight: "3em",
                            }}
                          >
                            {r.content}
                          </div>
                          {r.content.length > 100 && (
                            <button
                              className="btn btn-link btn-sm p-0 pt-1"
                              onClick={() => handleShowContentDetail(r.content)}
                              style={{ lineHeight: 1 }}
                            >
                              Xem chi tiết...
                            </button>
                          )}
                        </td>
                        <td className="text-center">
                          <span
                            className={`badge ${
                              r.status === "VISIBLE"
                                ? "bg-success"
                                : r.status === "HIDDEN"
                                ? "bg-warning text-dark"
                                : "bg-danger"
                            }`}
                          >
                            {r.status === "VISIBLE"
                              ? "Hiển thị"
                              : r.status === "HIDDEN"
                              ? "Bị ẩn"
                              : "Đã xóa"}
                          </span>
                        </td>

                        {/* CỘT HÀNH ĐỘNG MỚI – NÚT XẾP DỌC, RÕ KHUNG HƠN */}
                        <td className="text-center">
                          {r.status === "VISIBLE" && (
                            <div className="d-flex flex-column align-items-center gap-2">
                              <button
                                className="btn btn-sm btn-warning d-flex align-items-center justify-content-center rounded-pill shadow-sm"
                                onClick={() => handleHideReview(r.reviewId)}
                                style={{ minWidth: "110px" }}
                              >
                                <i className="bi bi-eye-slash me-1" />
                                Ẩn
                              </button>
                              <button
                                className="btn btn-sm btn-danger d-flex align-items-center justify-content-center rounded-pill shadow-sm"
                                onClick={() => handleDeleteReview(r.reviewId)}
                                style={{ minWidth: "110px" }}
                              >
                                <i className="bi bi-trash me-1" />
                                Xóa
                              </button>
                            </div>
                          )}

                          {r.status === "HIDDEN" && (
                            <div className="d-flex flex-column align-items-center gap-2">
                              <button
                                className="btn btn-sm btn-success d-flex align-items-center justify-content-center rounded-pill shadow-sm"
                                onClick={() => handleUnhideReview(r.reviewId)}
                                style={{ minWidth: "110px" }}
                              >
                                <i className="bi bi-eye me-1" />
                                Hiện lại
                              </button>
                              <button
                                className="btn btn-sm btn-danger d-flex align-items-center justify-content-center rounded-pill shadow-sm"
                                onClick={() => handleDeleteReview(r.reviewId)}
                                style={{ minWidth: "110px" }}
                              >
                                <i className="bi bi-trash me-1" />
                                Xóa
                              </button>
                            </div>
                          )}

                          {r.status === "DELETED" && (
                            <span
                                  className="badge bg-light text-danger border border-danger px-3 py-2 rounded-pill d-inline-flex align-items-center justify-content-center"
                                  style={{ minWidth: "110px" }}
                                >
                                  <i className="bi bi-trash3 me-1" />
                                  Đã xóa
                                </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
          <nav className="mt-3">
            <ul className="pagination">
              <li className={`page-item ${reviewPage === 0 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setReviewPage(reviewPage - 1)}
                  disabled={reviewPage === 0}
                >
                  &laquo;
                </button>
              </li>
              {[...Array(reviewTotalPages)].map((_, idx) => (
                <li
                  key={idx}
                  className={`page-item ${idx === reviewPage ? "active" : ""}`}
                >
                  <button
                    className="page-link"
                    onClick={() => setReviewPage(idx)}
                  >
                    {idx + 1}
                  </button>
                </li>
              ))}
              <li
                className={`page-item ${
                  reviewPage === reviewTotalPages - 1 ||
                  reviewTotalPages === 0
                    ? "disabled"
                    : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => setReviewPage(reviewPage + 1)}
                  disabled={
                    reviewPage === reviewTotalPages - 1 ||
                    reviewTotalPages === 0
                  }
                >
                  &raquo;
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* ------------------------------------------------------------------------------------------------ */}
      {/* TAB 2: REVIEW BỊ BÁO CÁO */}
      {tab === 1 && (
        <div>
          <div className="d-flex gap-3 mb-3 align-items-end">
            <div>
              <label className="form-label">Trạng thái</label>
              <select
                className="form-select"
                value={reportedStatus}
                onChange={(e) => setReportedStatus(e.target.value)}
              >
                {reportStatusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setReportedPage(0)}
            >
              Tìm kiếm
            </button>
          </div>
          {loadingReported ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Đang tải...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "90px" }}>Review ID</th>
                    <th style={{ width: "180px" }}>Book</th>
                    <th style={{ width: "150px" }}>Người viết</th>
                    <th style={{ width: "150px" }}>Người báo cáo</th>
                    <th style={{ minWidth: "200px" }}>Lý do</th>
                    <th style={{ width: "140px" }}>Ngày báo cáo</th>
                    <th style={{ width: "120px" }}>Trạng thái</th>
                    <th style={{ width: "130px" }}>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {reported.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center">
                        Không có dữ liệu
                      </td>
                    </tr>
                  ) : (
                    reported.map((r) => (
                      <tr key={r.reportId}>
                        <td className="text-center">{r.reviewId}</td>

                        {/* Cột BOOK giống tab Tất cả review */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={getBookImageUrl(
                                r.reviewId,
                                r.bookImageUrl
                              )}
                              alt="book"
                              style={{
                                width: 45,
                                height: 65,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                            <div
                              className="small"
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                lineHeight: "1.4",
                              }}
                            >
                              {r.bookName}
                            </div>
                          </div>
                        </td>

                        <td>{r.reviewerName}</td>
                        <td>{r.reporterName}</td>
                        <td>{r.reason}</td>
                        <td>
                          {r.createdAt &&
                            new Date(r.createdAt).toLocaleDateString("vi-VN")}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              r.status === "pending"
                                ? "bg-warning text-dark"
                                : r.status === "resolved_clean" ||
                                  r.status === "IGNORED"
                                ? "bg-success"
                                : r.status === "resolved_hidden"
                                ? "bg-secondary"
                                : "bg-danger"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-info"
                            onClick={() => handleShowDetail(r.reportId, false)}
                          >
                            Xem chi tiết
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <nav className="mt-3">
            <ul className="pagination">
              <li
                className={`page-item ${reportedPage === 0 ? "disabled" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => setReportedPage(reportedPage - 1)}
                  disabled={reportedPage === 0}
                >
                  &laquo;
                </button>
              </li>
              {[...Array(reportedTotalPages)].map((_, idx) => (
                <li
                  key={idx}
                  className={`page-item ${
                    idx === reportedPage ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => setReportedPage(idx)}
                  >
                    {idx + 1}
                  </button>
                </li>
              ))}
              <li
                className={`page-item ${
                  reportedPage === reportedTotalPages - 1 ||
                  reportedTotalPages === 0
                    ? "disabled"
                    : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => setReportedPage(reportedPage + 1)}
                  disabled={
                    reportedPage === reportedTotalPages - 1 ||
                    reportedTotalPages === 0
                  }
                >
                  &raquo;
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* ------------------------------------------------------------------------------------------------ */}
      {/* MODAL CHI TIẾT REPORT (Tab 2) */}
      {showDetail && (
        <div
          className="modal show d-flex align-items-center justify-content-center"
          style={{
            display: "block",
            background: "rgba(0,0,0,0.5)",
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1050,
          }}
          onClick={handleCloseDetail}
        >
          <div
            className="modal-dialog modal-lg"
            style={{ margin: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Chi tiết Review bị báo cáo
                  {showFullHistory && (
                    <span className="badge bg-info ms-2">Xem đầy đủ</span>
                  )}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseDetail}
                ></button>
              </div>
              <div
                className="modal-body"
                style={{ maxHeight: "70vh", overflowY: "auto" }}
              >
                {detailLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Đang tải...</span>
                    </div>
                  </div>
                ) : reportDetail ? (
                  <div>
                    <div className="row mb-3">
                      <div className="col-6">
                        <p>
                          <strong>Report ID:</strong> {selectedReportId}
                        </p>
                        <p>
                          <strong>Review ID:</strong> {reportDetail.reviewId}
                        </p>
                        <p>
                          <strong>Sách:</strong> {reportDetail.bookName}
                        </p>
                        <p>
                          <strong>Số sao:</strong>{" "}
                          <StarRating rating={reportDetail.rating} />
                        </p>
                      </div>
                      <div className="col-6">
                        <p>
                          <strong>Người viết:</strong>{" "}
                          {reportDetail.reviewerName}
                        </p>
                        <p>
                          <strong>Người báo cáo:</strong>{" "}
                          {reportDetail.reporterName}
                        </p>
                        <p>
                          <strong>Ngày báo cáo:</strong>{" "}
                          {reportDetail.createdAt &&
                            new Date(
                              reportDetail.createdAt
                            ).toLocaleString("vi-VN")}
                        </p>
                      </div>
                    </div>
                    <div className="mb-3">
                      <strong>Lý do báo cáo:</strong>
                      <p className="text-danger">{reportDetail.reason}</p>
                    </div>
                    <div className="mb-3">
                      <strong>Nội dung review:</strong>
                      <p className="border p-2 bg-light">
                        {reportDetail.reviewContent}
                      </p>
                    </div>
                    <div className="mb-3">
                      <strong>Trạng thái:</strong>
                      <span
                        className={`badge ms-2 ${
                          normalizedStatus === "pending"
                            ? "bg-warning text-dark"
                            : normalizedStatus === "resolved_clean" ||
                              normalizedStatus === "ignored"
                            ? "bg-success"
                            : normalizedStatus === "resolved_hidden"
                            ? "bg-secondary"
                            : normalizedStatus === "resolved_deleted"
                            ? "bg-danger"
                            : "bg-info"
                        }`}
                      >
                        {reportDetail.status}
                      </span>
                      {reportDetail.resolveReason && (
                        <p className="small text-muted mt-1">
                          Lý do xử lý: {reportDetail.resolveReason}
                        </p>
                      )}
                    </div>
                    <div className="mb-3">
                      <button
                        className={`btn btn-sm ${
                          showFullHistory ? "btn-secondary" : "btn-outline-info"
                        }`}
                        onClick={toggleHistoryView}
                        disabled={detailLoading}
                      >
                        {detailLoading
                          ? "Đang tải..."
                          : showFullHistory
                          ? "Ẩn lịch sử mượn"
                          : "Xem lịch sử mượn"}
                      </button>
                    </div>
                    {showFullHistory &&
                      reportDetail.borrowerHistory &&
                      Array.isArray(reportDetail.borrowerHistory) &&
                      reportDetail.borrowerHistory.length > 0 && (
                        <div className="border-top pt-3">
                          <strong className="d-block mb-2">
                            📚 Lịch sử mượn của người viết:
                          </strong>
                          <div className="list-group">
                            {reportDetail.borrowerHistory.map((h, index) => (
                              <div key={index} className="list-group-item">
                                <div className="d-flex w-100 justify-content-between">
                                  <h6 className="mb-1">
                                    Đơn mượn #{h.orderId}
                                  </h6>
                                  <span className="badge bg-info">
                                    {h.orderStatus}
                                  </span>
                                </div>
                                <p className="mb-1 small">
                                  <strong>Ngày mượn:</strong>{" "}
                                  {h.borrowDate &&
                                    new Date(
                                      h.borrowDate
                                    ).toLocaleDateString("vi-VN")}{" "}
                                  | <strong>Hạn trả:</strong>{" "}
                                  {h.returnDeadline &&
                                    new Date(
                                      h.returnDeadline
                                    ).toLocaleDateString("vi-VN")}
                                </p>
                                <p className="mb-0 small">
                                  <strong>Tổng tiền:</strong>{" "}
                                  <span className="text-success fw-bold">
                                    {h.totalAmount?.toLocaleString()} VNĐ
                                  </span>
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    {showFullHistory &&
                      (!reportDetail.borrowerHistory ||
                        reportDetail.borrowerHistory.length === 0) && (
                        <div className="alert alert-info">
                          Người viết chưa có lịch sử mượn sách.
                        </div>
                      )}
                  </div>
                ) : (
                  <div className="alert alert-warning">
                    Không có dữ liệu chi tiết.
                  </div>
                )}
              </div>
              <div className="modal-footer">
                {shouldShowActionButtons && (
                  <>
                    <button
                      className="btn btn-success"
                      onClick={handleResolveClean}
                    >
                      Không vi phạm
                    </button>
                    <button
                      className="btn btn-warning"
                      onClick={handleResolveHide}
                    >
                      Ẩn review
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={handleResolveDelete}
                    >
                      Xóa review
                    </button>
                  </>
                )}

                {reportDetail && showResolvedMessage && (
                  <span className="text-muted small">Đã xử lý xong.</span>
                )}

                <button
                  className="btn btn-secondary"
                  onClick={handleCloseDetail}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------------------------------------ */}
      {/* MODAL HIỂN THỊ NỘI DUNG ĐẦY ĐỦ (Tab 1) */}
      {showContentModal && (
        <div
          className="modal show d-flex align-items-center justify-content-center"
          style={{
            display: "block",
            background: "rgba(0,0,0,0.5)",
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1051,
          }}
          onClick={handleCloseContentDetail}
        >
          <div
            className="modal-dialog modal-md"
            style={{ margin: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Nội dung Review đầy đủ</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseContentDetail}
                ></button>
              </div>
              <div className="modal-body">
                <p style={{ whiteSpace: "pre-wrap" }}>{modalContent}</p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={handleCloseContentDetail}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NHẬP LÝ DO */}
      <ReasonModal
        show={showReasonModal}
        onClose={() => setShowReasonModal(false)}
        onSubmit={isReportAction ? submitReportHide : submitReviewHide}
        isReportAction={isReportAction}
        reviewId={actionReviewId}
      />
    </div>
  );
}
