import api from "./api";

const bookService = {
  getBooksPage: async (params = {}) => (await api.get("/books", { params })).data,
  getBooks: async (params = {}) => {
    const { data } = await api.get("/books", { params });
    return Array.isArray(data) ? data : data.content || [];
  },
  getBookById: async (id) => (await api.get(`/books/${id}`)).data,
  createBook: async (book) => (await api.post("/books", book)).data,
  updateBook: async (id, book) => (await api.put(`/books/${id}`, book)).data,
  deleteBook: async (id) => (await api.delete(`/books/${id}`)).data,
};

export default bookService;
