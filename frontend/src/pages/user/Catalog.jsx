import { useEffect, useState } from "react";
import bookService from "../../services/bookService";
import loanService from "../../services/loanService";
import { useAuth } from "../../hooks/useAuth";
import { useSearchParams } from "react-router-dom";
import favoritesService from "../../services/favoritesService";

export default function Catalog() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [result, setResult] = useState({ content: [], totalPages: 0, number: 0 });
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("");
  const [available, setAvailable] = useState(true);
  const [page, setPage] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [requestingId, setRequestingId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [favoriteIds, setFavoriteIds] = useState(() => favoritesService.get(user?.username));
  const requestKey = `${q}|${category}|${available}|${page}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    bookService.getBooksPage({ q: q || undefined, category: category || undefined, available: available || undefined, page, size: 12 })
      .then((data) => { if (active) { setResult(data); setError(""); setLoadedKey(requestKey); } })
      .catch(() => { if (active) { setError("No se pudo cargar el catálogo"); setLoadedKey(requestKey); } });
    return () => { active = false; };
  }, [q, category, available, page, requestKey]);

  const handleRequest = async (book) => {
    setRequestingId(book.id); setMessage({ type: "", text: "" });
    try { await loanService.createLoan({ bookId: book.id }); setMessage({ type: "success", text: `Solicitud enviada: "${book.title}"` }); }
    catch (e) { setMessage({ type: "error", text: e.response?.data || "No se pudo solicitar el libro." }); }
    finally { setRequestingId(null); }
  };
  const toggleFavorite = book => {
    const result = favoritesService.toggle(user?.username, book.id);
    setFavoriteIds(result.ids);
  };

  return <div>
    <h1>Catálogo</h1>
    <div className="inline-form">
      <input placeholder="Buscar título o autor" value={q} onChange={(e) => { setPage(0); setQ(e.target.value); }} />
      <input placeholder="Categoría" value={category} onChange={(e) => { setPage(0); setCategory(e.target.value); }} />
      <label><input type="checkbox" checked={available} onChange={(e) => { setPage(0); setAvailable(e.target.checked); }} /> Solo disponibles</label>
    </div>
    {loading && <p>Cargando catálogo...</p>}{error && <p className="form-error">{error}</p>}
    {message.text && <p className={message.type === "success" ? "form-success" : "form-error"}>{message.text}</p>}
    {!loading && !error && <>
      <div className="grid-cards">
        {result.content.length === 0 && <p>No hay libros con esos filtros.</p>}
        {result.content.map((book) => <div key={book.id} className="card user-catalog-card">
          {user?.role === "USER" && <button className={`user-favorite-toggle ${favoriteIds.includes(book.id) ? "is-favorite" : ""}`} aria-label={favoriteIds.includes(book.id) ? `Quitar ${book.title} de favoritos` : `Agregar ${book.title} a favoritos`} title={favoriteIds.includes(book.id) ? "Quitar de favoritos" : "Agregar a favoritos"} onClick={() => toggleFavorite(book)}>{favoriteIds.includes(book.id) ? "♥" : "♡"}</button>}
          {book.coverUrl && <img src={book.coverUrl} alt={`Portada de ${book.title}`} style={{ width: "100%", maxHeight: 210, objectFit: "contain" }} />}
          <h3>{book.title}</h3><p>{book.author}</p>
          {book.category && <p className="muted">{book.category}</p>}
          {book.description && <p>{book.description}</p>}
          <p>Disponibles: {book.availableCopies}</p>
          {user?.role === "USER" ? <button className="btn" disabled={requestingId === book.id || book.availableCopies < 1} onClick={() => handleRequest(book)}>{requestingId === book.id ? "Solicitando..." : "Solicitar préstamo"}</button> : user?.role === "ADMIN" ? <a className="btn" href="/admin/books">Gestionar inventario</a> : <a className="btn" href="/login">Inicia sesión para solicitar</a>}
        </div>)}
      </div>
      {result.totalPages > 1 && <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 16 }}>
        <button className="btn" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>Anterior</button>
        <span>Página {page + 1} de {result.totalPages}</span>
        <button className="btn" disabled={page + 1 >= result.totalPages} onClick={() => setPage((p) => p + 1)}>Siguiente</button>
      </div>}
    </>}
  </div>;
}
