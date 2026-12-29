import api from "./api";

const dashboardService = {
  publicMetrics: async () => (await api.get("/api/public/metrics")).data,
  adminMetrics: async () => (await api.get("/api/admin/metrics")).data,
  userMetrics: async () => (await api.get("/api/user/metrics")).data,
  myProfile: async () => (await api.get("/api/user/me")).data,
  exportLoans: async (format) => {
    const { data } = await api.get("/api/admin/loans/export", { params: { format }, responseType: "blob" });
    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smartlibrary-loans.${format}`;
    link.click();
    URL.revokeObjectURL(url);
  },
};

export default dashboardService;
