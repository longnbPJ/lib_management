import api from "./axios";

// Lấy thông tin tài khoản hiện tại
export const getMyInfo = async () => {
  const res = await api.get("/my-info");
  return res.data; // ApiResponse<AccountResponse>
};

// Cập nhật thông tin cá nhân
export const updateMyInfo = async (data) => {
  const res = await api.put("/my-info", data);
  return res.data; // ApiResponse<AccountResponse>
};

// Đổi mật khẩu của chính mình
export const changeMyPassword = async (data) => {
  const res = await api.put("/my-info/changePassword", data);
  return res.data; // ApiResponse<Void>
};
