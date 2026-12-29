import axios from "axios";

const baseURL = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/$/, "");
export const api = axios.create({ baseURL, withCredentials: true, headers: { "Content-Type": "application/json" } });

let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token || null;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((request) => {
  if (accessToken) request.headers.Authorization = `Bearer ${accessToken}`;
  return request;
});

api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  const isAuthRoute = original?.url?.includes("/auth/login") || original?.url?.includes("/auth/refresh-token");
  if (error.response?.status !== 401 || !original || original._retried || isAuthRoute || !original.headers?.Authorization) {
    return Promise.reject(error);
  }
  original._retried = true;
  try {
    refreshPromise ||= api.post("/auth/refresh-token").then(({ data }) => data.accessToken).finally(() => { refreshPromise = null; });
    const nextToken = await refreshPromise;
    setAccessToken(nextToken);
    original.headers.Authorization = `Bearer ${nextToken}`;
    return api(original);
  } catch (refreshError) {
    setAccessToken(null);
    window.dispatchEvent(new Event("auth:expired"));
    return Promise.reject(refreshError);
  }
});

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message || (error?.code === "ERR_NETWORK" ? "Could not reach the server. Check your connection and try again." : fallback);
