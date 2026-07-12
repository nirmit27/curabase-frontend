import { api } from "./api";

const AUTH_STORAGE_KEY = "pms_auth";

export const getStoredAuth = () => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const storeAuth = (authPayload) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authPayload));
};

export const clearStoredAuth = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getCurrentUser = async (tokenOverride) => {
  const token = tokenOverride || getStoredAuth()?.token;

  if (!token) {
    throw new Error("No authentication token available.");
  }

  const response = await api.get("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
};

export const loginUser = async ({ email, password }) => {
  // NOTE: Authentication is now done via email + password.
  // The backend resolves the user from the supplied email and validates the password.
  const response = await api.post("/auth/login", { email, password });
  const authPayload = {
    token: response.data.access_token,
    user: null,
  };

  storeAuth(authPayload);
  const user = await getCurrentUser(authPayload.token);
  authPayload.user = user;
  storeAuth(authPayload);

  return authPayload;
};

export const getRoleHomePath = (role) => {
  if (role === "patient") return "/my-record";
  return "/";
};

export const registerUser = async ({ username, email, password }) => {
  // NOTE: Self-registration always creates a PATIENT account.
  // Admin, doctor, and staff accounts must be provisioned by an admin
  // (out of band) and cannot be self-registered for security reasons.
  await api.post("/auth/register", {
    username,
    email,
    password,
    role: "patient",
  });

  return loginUser({ email, password });
};

export const logoutUser = () => {
  clearStoredAuth();
};
