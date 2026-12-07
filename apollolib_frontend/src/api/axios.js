// api.js
// Mục tiêu:
// - Tự động gắn access token vào mọi request
// - Xử lý lỗi mạng (không có response từ server)
// - Không retry cho các endpoint auth đặc biệt
// - Tự refresh token khi gặp 401
// - Chống "refresh storm" khi nhiều request cùng 401

import axios from "axios";
import { API_BASE_URL } from "../config/endpoints";

/* =========================================================
   1. TẠO AXIOS INSTANCE CHÍNH
   - baseURL lấy từ env của React
   - mọi request trong app nên dùng instance này
========================================================= */
const api = axios.create({
  baseURL: API_BASE_URL,
});

/* =========================================================
   2. REQUEST INTERCEPTOR
   - Tự động gắn Bearer access token vào header Authorization
   - Luôn đảm bảo config.headers tồn tại để tránh lỗi edge-case
========================================================= */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================================================
   3. CƠ CHẾ CHỐNG "REFRESH STORM"
   - isRefreshing: đánh dấu đang refresh token hay chưa
   - failedQueue: hàng đợi các request bị 401 khi refresh đang chạy
   - processQueue: giải phóng queue sau khi refresh xong
========================================================= */
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, newToken = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(newToken);
  });
  failedQueue = [];
};

/* =========================================================
   4. RESPONSE INTERCEPTOR
   - Thành công: trả response như bình thường
   - Thất bại:
     + Nếu không có response => lỗi mạng
     + Nếu thuộc noRetryEndpoints => reject luôn
     + Nếu 401 => refresh token & retry
========================================================= */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error;

    /* -----------------------------------------------------
       4.1. LỖI MẠNG / SERVER KHÔNG PHẢN HỒI
       - Axios sẽ không có response trong trường hợp này
       - Trả về format nhất quán để UI đọc message
    ----------------------------------------------------- */
    if (!response) {
      return Promise.reject({
        response: {
          status: 0,
          data: {
            message: "Không thể kết nối đến máy chủ. Vui lòng thử lại sau.",
          },
        },
        isNetworkError: true,
        originalError: error,
      });
    }

    /* -----------------------------------------------------
       4.2. DANH SÁCH ENDPOINT KHÔNG ĐƯỢC REFRESH/RETRY
       - Tránh loop vô hạn hoặc retry sai logic auth
       - Guard config.url để không bị lỗi undefined
    ----------------------------------------------------- */
    const noRetryEndpoints = [
      "/auth/login",
      "/auth/register",
      "/auth/verify-email",
      "/auth/set-username",
      "/auth/set-password",
      "/auth/forgot-password",
      "/auth/refresh",
    ];

    const reqUrl = config?.url || "";
    if (noRetryEndpoints.some((url) => reqUrl.includes(url))) {
      return Promise.reject(error);
    }

    /* -----------------------------------------------------
       4.3. XỬ LÝ 401 + REFRESH TOKEN
       - Chỉ refresh 1 lần cho mỗi request (config._retry)
       - Nếu đang refresh, các request khác sẽ đợi trong queue
    ----------------------------------------------------- */
    if (response.status === 401 && !config._retry) {
      config._retry = true;

      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        return Promise.reject(error);
      }

      // Nếu đang refresh: đưa request hiện tại vào hàng đợi
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          config.headers = config.headers ?? {};
          config.headers.Authorization = `Bearer ${newToken}`;
          return api(config); // retry bằng instance api
        });
      }

      // Bắt đầu refresh mới
      isRefreshing = true;

      try {
        /* -----------------------------------------------
           4.3.1. GỌI REFRESH TOKEN
           - Dùng axios global để tránh dính interceptor noRetry
        ----------------------------------------------- */
        const res = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            headers: { Authorization: `Bearer ${refreshToken}` },
          }
        );

        const {
          token: newToken,
          refreshToken: newRefreshToken,
          account,
        } = res.data.result;

        /* -----------------------------------------------
           4.3.2. LƯU TOKEN MỚI VÀO LOCALSTORAGE
        ----------------------------------------------- */
        localStorage.setItem("token", newToken);
        localStorage.setItem("refreshToken", newRefreshToken);
        localStorage.setItem("account", JSON.stringify(account));

        /* -----------------------------------------------
           4.3.3. GIẢI PHÓNG CÁC REQUEST ĐANG ĐỢI
           - Truyền token mới cho tất cả request trong queue
        ----------------------------------------------- */
        processQueue(null, newToken);

        /* -----------------------------------------------
           4.3.4. RETRY REQUEST BAN ĐẦU
           - Đảm bảo headers tồn tại
           - Retry bằng instance api (không dùng axios global)
        ----------------------------------------------- */
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${newToken}`;
        return api(config);
      } catch (err) {
        /* -----------------------------------------------
           4.3.5. REFRESH FAIL
           - Xóa dữ liệu auth
           - Reject toàn bộ queue
        ----------------------------------------------- */
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("account");

        processQueue(err, null);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // Các lỗi khác giữ nguyên
    return Promise.reject(error);
  }
);

export default api;
