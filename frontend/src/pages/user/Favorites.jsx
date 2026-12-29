import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import bookService from "../../services/bookService";
import favoritesService from "../../services/favoritesService";
import { useAuth } from "../../hooks/useAuth";

export default function UserFavorites() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favoriteIds, setFavoriteIds] = useState(() => favoritesService.get(user?.username));

  useEffect(() => {
    let live = true;
    const sync = () => setFavoriteIds(favoritesService.get(user?.username));
    window.addEventListener("smartlibrary-favorites-updated", sync);
    bookService.getBooks({ size: 100 }).then(all => {
      if (live) setBooks(all.filter(book => favoritesService.get(user?.username).includes(book.id)));
    }).catch(() => live && setError("No se pudieron cargar tus favoritos.")).finally(() => live && setLoading(false));
    return () => { live = false; window.removeEventListener("smartlibrary-favorites-updated", sync); };
  }, [user?.username]);

  const remove = id => {
    favoritesService.toggle(user?.username, id);
    setBooks(current => current.filter(book => book.id !== id));
  };

  return <div className="user-extra-page"><div className="user-page-heading"><div><h1>Mis Favoritos</h1><p>Tu lista personal de libros para consultar después.</p></div><Link className="admin-add-book" to="/user/catalog">Explorar catálogo</Link></div>
    {loading && <p className="admin-loading">Cargando favoritos...</p>}{error && <p className="admin-error">{error}</p>}
    {!loading && !error && !books.length && <section className="admin-panel user-empty-panel"><span>♡</span><h2>Aún no guardaste libros</h2><p>En el catálogo, toca el corazón de un libro para agregarlo aquí.</p><Link className="admin-add-book" to="/user/catalog">Ver catálogo</Link></section>}
    <div className="user-favorites-grid">{books.filter(book => favoriteIds.includes(book.id)).map(book => <article className="admin-panel user-favorite-card" key={book.id}><div className="user-favorite-cover">{book.coverUrl ? <img src={book.coverUrl} alt={`Portada de ${book.title}`} /> : <span>▤</span>}</div><div><h2>{book.title}</h2><p>{book.author}</p><small>{book.availableCopies} ejemplares disponibles</small><div><Link to={`/user/catalog?q=${encodeURIComponent(book.title)}`}>Ver libro</Link><button onClick={() => remove(book.id)}>Quitar favorito</button></div></div></article>)}</div>
  </div>;
}
