import api from "./axios";

// TAB 1 - Tat ca review
export const searchReviews = ({
  page = 0,
  size = 10,
  bookKeyword,
  userKeyword,
  rating,
  status,
}) => {
  const params = { page, size };

  if (bookKeyword) params.bookKeyword = bookKeyword;
  if (userKeyword) params.userKeyword = userKeyword;
  if (rating) params.rating = rating;
  if (status) params.status = status;

  return api.get("/librarian/reviews", { params });
};

// Hide review
export const hideReview = (reviewId, reason) => {
  return api.put(`/librarian/reviews/${reviewId}/hide`, {
    reason,
  });
};

// Unhide review
export const unhideReview = (reviewId) => {
  return api.put(`/librarian/reviews/${reviewId}/unhide`);
};

// Soft delete review
export const deleteReviewByLibrarian = (reviewId) => {
  return api.delete(`/librarian/reviews/${reviewId}`);
};

// TAB 2 - Review bi bao cao
export const getReportedReviews = ({
  page = 0,
  size = 20,
  status,
  includeHistory = false,
}) => {
  const params = { page, size, includeHistory };
  if (status) params.status = status; // pending / resolved_clean / resolved_hidden / resolved_deleted
  return api.get("/librarian/reviews/reported", { params });
};

// Lấy chi tiết một report
export const getReportDetail = (reportId, includeHistory = false) => {
  return api.get(`/librarian/reviews/reported/${reportId}`, {
    params: { includeHistory },
  });
};

// Xu ly report: giu nguyen
export const resolveReportKeep = (reportId) => {
  return api.put(`/librarian/reviews/reported/${reportId}/keep`);
};

// Xu ly report: an review
export const resolveReportHide = (reportId, reason) => {
  return api.put(`/librarian/reviews/reported/${reportId}/hide`, { reason });
};

// Xu ly report: xoa review
export const resolveReportDelete = (reportId, reason) => {
  return api.put(`/librarian/reviews/reported/${reportId}/delete`, { reason });
};
