import api from "./axios";

// Public: danh sach review theo sach (Page)
export const getBookReviews = (bookId, page = 0, size = 5) => {
  return api.get(`/reviews/book/${bookId}`, {
    params: { page, size },
  });
};

// Reader: review cua chinh minh
export const getMyReview = (bookId) => {
  return api.get(`/reviews/my/${bookId}`);
};

// Reader: check du dieu kien review hay khong
export const canReview = (bookId) => {
  return api.get(`/reviews/can-review`, {
    params: { bookId },
  });
};

// Reader: tao review moi
export const createReview = (payload) => {
  // { bookId, rating, content }
  return api.post(`/reviews/create`, payload);
};

// Reader: cap nhat review (1 lan)
export const updateReview = (payload) => {
  // { reviewId, rating, content }
  return api.put(`/reviews/update`, payload);
};

// Bao cao review
export const reportReview = (payload) => {
  // { reviewId, reason }
  return api.post(`/review-report`, payload);
};
