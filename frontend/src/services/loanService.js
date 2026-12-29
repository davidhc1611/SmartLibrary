import api from "./api";

const loanService = {
  getLoans: async () => (await api.get("/loans")).data,
  getMyLoans: async () => (await api.get("/loans/my")).data,
  createLoan: async (data) => (await api.post("/loans", data)).data,
  approveLoan: async (id) => (await api.patch(`/loans/${id}/approve`)).data,
  rejectLoan: async (id, reason) => (await api.patch(`/loans/${id}/reject`, { reason })).data,
  returnBook: async (id) => (await api.patch(`/loans/${id}/return`)).data,
  cancelLoan: async (id) => (await api.patch(`/loans/${id}/cancel`)).data,
};

export default loanService;
