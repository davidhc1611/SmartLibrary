import api from "./api";

const libraryService = {
  getPublicProfile: async () => (await api.get("/api/public/library-profile")).data,
  getAdminProfile: async () => (await api.get("/api/admin/profile")).data,
  updateAdminProfile: async (profile) => (await api.put("/api/admin/profile", profile)).data,
};

export default libraryService;
