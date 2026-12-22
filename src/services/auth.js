import { api, setCsrfToken } from "./api";

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const loginUser = async ({ email, password }) => {
  const response = await api.post("/auth/login", { email, password });
  setCsrfToken(response.data.csrf_token);
  return response.data.user;
};

export const getRoleHomePath = (role) =>
  role === "patient" ? "/my-record" : "/";

export const registerUser = async ({ username, email, password }) => {
  await api.post("/auth/register", {
    username,
    email,
    password,
    role: "patient",
  });
  return loginUser({ email, password });
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  await api.post("/auth/change-password", {
    current_password: currentPassword,
    new_password: newPassword,
  });
  return getCurrentUser();
};

export const listAdminUsers = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

export const createAdminUser = async (user) => {
  const response = await api.post("/admin/users", user);
  return response.data;
};

export const updateAdminUserRole = async (userId, role) => {
  const response = await api.patch(`/admin/users/${encodeURIComponent(userId)}/role`, {
    role,
  });
  return response.data;
};

export const updateAdminUserStatus = async (userId, isActive) => {
  const response = await api.patch(
    `/admin/users/${encodeURIComponent(userId)}/active`,
    { is_active: isActive },
  );
  return response.data;
};

export const getRolePermissions = async () => {
  const response = await api.get("/admin/roles/permissions");
  return response.data;
};

export const saveRolePermissions = async (role, permissions) => {
  const response = await api.put(
    `/admin/roles/${encodeURIComponent(role)}/permissions`,
    { permissions },
  );
  return response.data;
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } finally {
    setCsrfToken(null);
  }
};
