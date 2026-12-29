import api from "./api";

const userService = {
  getProfile: async () => (await api.get("/api/user/me")).data,
  updateProfile: async profile => (await api.put("/api/user/me", profile)).data,
  changePassword: async data => (await api.patch("/api/user/me/password", data)).data,
  requestEmailChange: async email => (await api.post("/api/user/me/email-change", { email })).data,
  confirmEmailChange: async data => (await api.post("/api/user/me/email-change/verify", data)).data,
  requestTwoFactorCode: async () => (await api.post("/api/user/me/two-factor/request")).data,
  updateTwoFactor: async data => (await api.patch("/api/user/me/two-factor", data)).data,
  getUsers: async () => (await api.get("/api/users")).data,
  getUserById: async id => (await api.get(`/api/users/${id}`)).data,
  updateUserRole: async (id, role) => (await api.put(`/api/users/${id}/role`, { role })).data,
  deleteUser: async id => (await api.delete(`/api/users/${id}`)).data,
};

export default userService;
