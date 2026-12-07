import axios from "axios";
import api from "./axios";
const API_URL = "/wishlist";

export const wishlistApi = {
  getByAccount: (accountId) => api.get(`${API_URL}/${accountId}`),
  add: (data) => api.post(API_URL, data),
  remove: (accountId, bookId) =>
    api.delete(`${API_URL}/${accountId}/${bookId}`),
};
