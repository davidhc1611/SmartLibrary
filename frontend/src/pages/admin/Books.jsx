import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import bookService from "../../services/bookService";
import { useFetch } from "../../hooks/useFetch";

const blank = { title: "", author: "", isbn: "", category: "", publisher: "", year: "", description: "", shelfLocation: "", totalCopies: 1, availableCopies: 1, coverUrl: "", active: true };
const fetchBooks = () => bookService.getBooks({ size: 100 });

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: books, loading, error, reload } = useFetch(fetchBooks, "No se pudieron cargar los libros");
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(() => searchParams.get("nuevo") === "1");
  const searchTerm = (searchParams.get("q") || "").toLocaleLowerCase("es");
  const visibleBooks = books.filter(book => [book.title, book.author, book.isbn, book.category].some(value => String(value || "").toLocaleLowerCase("es").includes(searchTerm)));
  const [actionError, setActionError] = useState("");
  const change = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));
  const startCreate = () => { setEditId(null); setForm(blank); setShowForm(true); setActionError(""); setSearchParams(searchTerm ? { q: searchParams.get("q") } : {}); };
  const startEdit = (book) => { setEditId(book.id); setForm({ ...blank, ...book, year: book.year ?? "" }); setShowForm(true); setActionError(""); };

  const save = async (e) => {
    e.preventDefault(); setActionError("");
    const payload = { ...form, year: form.year === "" ? null : Number(form.year), totalCopies: Number(form.totalCopies), availableCopies: Number(form.availableCopies) };
    try {
      if (editId) await bookService.updateBook(editId, payload); else await bookService.createBook(payload);
      setShowForm(false); setForm(blank); setEditId(null); setSearchParams(searchTerm ? { q: searchParams.get("q") } : {}); reload();
    } catch (err) { setActionError(err.response?.data || "No se pudo guardar el libro"); }
  };

  const remove = async (book) => {
    if (!window.confirm(`¿Dar de baja "${book.title}"?`)) return;
    try { await bookService.deleteBook(book.id); reload(); }
    catch { setActionError("No se pudo dar de baja el libro"); }
  };

  return <div>
    <h1>Gestión de libros</h1>
    {!showForm && <button className="btn" onClick={startCreate}>Nuevo libro</button>}
    {showForm && <form onSubmit={save} className="inline-form">
      <h2>{editId ? "Editar libro" : "Nuevo libro"}</h2>
      <input placeholder="Título" value={form.title} onChange={change("title")} required />
      <input placeholder="Autor" value={form.author} onChange={change("author")} required />
      <input placeholder="ISBN" value={form.isbn || ""} onChange={change("isbn")} />
      <input placeholder="Categoría" value={form.category || ""} onChange={change("category")} />
      <input placeholder="Editorial" value={form.publisher || ""} onChange={change("publisher")} />
      <input type="number" placeholder="Año" value={form.year} onChange={change("year")} />
      <input placeholder="Ubicación en estante" value={form.shelfLocation || ""} onChange={change("shelfLocation")} />
      <input type="number" min="1" placeholder="Total de ejemplares" value={form.totalCopies} onChange={change("totalCopies")} required />
      <input type="number" min="0" max={form.totalCopies} placeholder="Disponibles" value={form.availableCopies} onChange={change("availableCopies")} required />
      <input placeholder="URL de portada" value={form.coverUrl || ""} onChange={change("coverUrl")} />
      <textarea placeholder="Descripción" value={form.description || ""} onChange={change("description")} />
      {actionError && <p className="form-error">{actionError}</p>}
      <div style={{ display: "flex", gap: 8 }}><button className="btn" type="submit">Guardar</button><button className="btn" type="button" onClick={() => { setShowForm(false); setSearchParams(searchTerm ? { q: searchParams.get("q") } : {}); }}>Cancelar</button></div>
    </form>}
    {actionError && !showForm && <p className="form-error">{actionError}</p>}
    {loading && <p>Cargando libros...</p>}{error && <p className="form-error">{error}</p>}
    {searchTerm && <p className="muted">Resultados para “{searchParams.get("q")}”: {visibleBooks.length}</p>}
    {!loading && !error && <table className="data-table">
      <thead><tr><th>Portada</th><th>Título</th><th>Autor</th><th>Categoría</th><th>Stock</th><th></th></tr></thead>
      <tbody>
        {visibleBooks.length === 0 && <tr><td colSpan={6}>{searchTerm ? "No hay libros que coincidan con la búsqueda." : "No hay libros registrados."}</td></tr>}
        {visibleBooks.map((book) => <tr key={book.id}>
          <td>{book.coverUrl ? <img src={book.coverUrl} alt={`Portada de ${book.title}`} style={{ width: 42, height: 56, objectFit: "cover" }} /> : "—"}</td>
          <td>{book.title}</td><td>{book.author}</td><td>{book.category || "—"}</td><td>{book.availableCopies}/{book.totalCopies}</td>
          <td><button className="btn-link" onClick={() => startEdit(book)}>Editar</button><button className="btn-link" onClick={() => remove(book)}>Dar de baja</button></td>
        </tr>)}
      </tbody>
    </table>}
  </div>;
}
