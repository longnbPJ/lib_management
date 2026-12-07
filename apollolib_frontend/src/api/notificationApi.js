import api from "./axios";

// ADMIN: gửi thông báo
export const sendNotification = async (data) => {
  const res = await api.post("/notifications/send", data);
  return res.data;
};

// ADMIN: lịch sử gửi
export const getNotificationHistory = async () => {
  const res = await api.get("/notifications/history");
  return res.data;
};

// ADMIN: chi tiết thông báo
export const getNotificationDetail = async (id) => {
  const res = await api.get(`/notifications/${id}`);
  return res.data;
};

// READER / LIBRARIAN: thông báo của tôi
export const getMyNotifications = async () => {
  const res = await api.get("/notifications/my");
  return res.data;
};

// Đánh dấu đã đọc
export const markAsRead = async (recipientId) => {
  const res = await api.put(`/notifications/read/${recipientId}`);
  return res.data;
};
