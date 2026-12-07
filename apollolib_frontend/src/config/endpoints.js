// Change this one address when switching the frontend to the deployed backend.
export const BACKEND_ORIGIN = "http://localhost:8080";
// export const BACKEND_ORIGIN = "http://apollolib.io.vn";

export const API_BASE_URL = `${BACKEND_ORIGIN}/api`;
export const WS_URL = `${BACKEND_ORIGIN}/ws`;
export const backendAssetUrl = (path) => `${BACKEND_ORIGIN}${path}`;
