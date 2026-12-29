import publicAsset from "../utils/publicAsset";
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import loanService from "../services/loanService";
import libraryService from "../services/libraryService";
import bookService from "../services/bookService";
import userService from "../services/userService";

const includes = (value, query) => String(value ?? "").toLocaleLowerCase("es").includes(query);

export default function AdminDashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [pendingLoans, setPendingLoans] = useState([]);
  const [libraryProfile, setLibraryProfile] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({ books: [], users: [], loans: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const pending = pendingLoans.length;
  const searchTerm = searchQuery.trim().toLocaleLowerCase("es");
  const hasSearch = searchTerm.length >= 2;
  const date = new Date();

  useEffect(() => {
    let live = true;
    const load = () => loanService.getLoans().then(loans => live && setPendingLoans(loans.filter(loan => loan.status === "PENDIENTE"))).catch(() => {});
    load();
    const timer = window.setInterval(load, 60000);
    return () => { live = false; window.clearInterval(timer); };
  }, [location.pathname]);

  useEffect(() => {
    let live = true;
    const loadProfile = () => libraryService.getPublicProfile().then(profile => live && setLibraryProfile(profile)).catch(() => {});
    loadProfile();
    window.addEventListener("library-profile-updated", loadProfile);
    return () => {
      live = false;
      window.removeEventListener("library-profile-updated", loadProfile);
    };
  }, []);

  useEffect(() => {
    if (!hasSearch) {
      return undefined;
    }
    let live = true;
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      try {
        const [books, users, loans] = await Promise.all([
          bookService.getBooks({ size: 100 }), userService.getUsers(), loanService.getLoans(),
        ]);
        if (!live) return;
        const matchingBooks = books.filter(book => [book.title, book.author, book.isbn, book.category].some(value => includes(value, searchTerm))).slice(0, 5);
        const matchingUsers = users.filter(person => [person.fullName, person.username, person.email].some(value => includes(value, searchTerm))).slice(0, 5);
        const userMap = Object.fromEntries(users.map(person => [person.id, person]));
        const bookMap = Object.fromEntries(books.map(book => [book.id, book]));
        const matchingLoans = loans.map(loan => ({ ...loan, bookTitle: bookMap[loan.bookId]?.title || `Libro ${loan.bookId}`, userName: userMap[loan.userId]?.fullName || userMap[loan.userId]?.username || `Usuario ${loan.userId}` }))
          .filter(loan => [loan.id, loan.status, loan.bookTitle, loan.userName, loan.loanDate].some(value => includes(value, searchTerm))).slice(0, 5);
        setSearchResults({ books: matchingBooks, users: matchingUsers, loans: matchingLoans });
      } catch {
        if (live) setSearchResults({ books: [], users: [], loans: [] });
      } finally {
        if (live) setSearchLoading(false);
      }
    }, 220);
    return () => { live = false; window.clearTimeout(timer); };
  }, [hasSearch, searchTerm]);

  const searchCount = useMemo(() => searchResults.books.length + searchResults.users.length + searchResults.loans.length, [searchResults]);
  const closeSearch = () => setSearchQuery("");

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" to="/admin"><span aria-hidden="true">{libraryProfile?.logoData ? <img src={libraryProfile.logoData} alt="" /> : <img src={publicAsset("smartlibrary-mark.svg")} alt="" />}</span><div><strong>{libraryProfile?.libraryName || "SmartLibrary"}</strong><small>Panel Admin</small></div></Link>
      <nav aria-label="Menú de administración">
        <NavLink end to="/admin"><span>▦</span>Dashboard</NavLink>
        <NavLink to="/admin/loans"><span>⇄</span>Solicitudes de Préstamo{pending > 0 && <b>{pending}</b>}</NavLink>
        <NavLink to="/admin/books"><span>▤</span>Inventario de Libros</NavLink>
        <NavLink to="/admin/users"><span>♙</span>Usuarios</NavLink>
        <NavLink to="/admin/loans"><span>▥</span>Estadísticas y Reportes</NavLink>
        <NavLink to="/admin/profile"><span>⚙</span>Perfil y biblioteca</NavLink>
      </nav>
      <div className="admin-sidebar-bottom"><Link to="/admin/profile" className="admin-current-user"><span>{libraryProfile?.logoData ? <img src={libraryProfile.logoData} alt={`Logo de ${libraryProfile.libraryName || "la biblioteca"}`} /> : <img src={publicAsset("smartlibrary-mark.svg")} alt="Logo SmartLibrary" />}</span><div><strong>{user?.username || "Administrador"}</strong><small>Ver / editar perfil</small></div></Link><button onClick={logout}><span>↪</span>Cerrar sesión</button></div>
    </aside>
    <div className="admin-workspace">
      <header className="admin-topbar">
        <div className="admin-mobile-brand"><img src={publicAsset("smartlibrary-mark.svg")} alt="" /> SmartLibrary</div>
        <div className="admin-top-spacer" />
        <div className="admin-search-wrap">
          <label className="admin-top-search"><span>⌕</span><input aria-label="Buscar libros, usuarios o solicitudes" placeholder="Buscar en el sistema..." value={searchQuery} onChange={event => setSearchQuery(event.target.value)} /></label>
          {hasSearch && <div className="admin-search-results">
            {searchLoading && <p>Buscando...</p>}
            {!searchLoading && searchCount === 0 && <p>No encontramos resultados para “{searchQuery}”.</p>}
            {!searchLoading && searchResults.books.length > 0 && <section><strong>Libros</strong>{searchResults.books.map(book => <button key={book.id} onClick={() => { navigate(`/admin/books?q=${encodeURIComponent(book.title)}`); closeSearch(); }}><span>▤</span><span>{book.title}<small>{book.author}</small></span></button>)}</section>}
            {!searchLoading && searchResults.users.length > 0 && <section><strong>Usuarios</strong>{searchResults.users.map(person => <button key={person.id} onClick={() => { navigate(`/admin/users?q=${encodeURIComponent(person.username)}`); closeSearch(); }}><span>♙</span><span>{person.fullName}<small>{person.email}</small></span></button>)}</section>}
            {!searchLoading && searchResults.loans.length > 0 && <section><strong>Solicitudes y préstamos</strong>{searchResults.loans.map(loan => <button key={loan.id} onClick={() => { navigate(`/admin/loans?q=${encodeURIComponent(loan.bookTitle)}`); closeSearch(); }}><span>⇄</span><span>{loan.bookTitle}<small>{loan.userName} · {loan.status}</small></span></button>)}</section>}
          </div>}
        </div>
        <div className="admin-notification-wrap"><button className="admin-notification" onClick={() => setNotificationsOpen(open => !open)} aria-label={`${pending} solicitudes pendientes`} aria-expanded={notificationsOpen}>♧{pending > 0 && <b>{pending}</b>}</button>{notificationsOpen && <div className="admin-notification-popover"><header><strong>Solicitudes pendientes</strong><span>{pending}</span></header>{pendingLoans.slice(0, 5).map(loan => <Link key={loan.id} to="/admin/loans" onClick={() => setNotificationsOpen(false)}><span>Solicitud #{loan.id}</span><small>Libro #{loan.bookId} · {loan.loanDate || "Hoy"}</small></Link>)}{pending === 0 && <p>No hay solicitudes por revisar.</p>}<Link className="admin-notification-all" to="/admin/loans" onClick={() => setNotificationsOpen(false)}>Abrir préstamos →</Link></div>}</div>
        <time className="admin-date" dateTime={date.toISOString()}>▣ {new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", year: "numeric" }).format(date)}</time>
        <Link to="/admin/books?nuevo=1" className="admin-add-book">＋ Agregar libro</Link>
      </header>
      <main className="admin-page"><Outlet /></main>
    </div>
  </div>;
}
