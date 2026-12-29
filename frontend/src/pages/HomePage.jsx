import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import bookService from "../services/bookService";
import dashboardService from "../services/dashboardService";
import { useAuth } from "../hooks/useAuth";
import PublicNav from "../components/PublicNav";
import libraryService from "../services/libraryService";

const categories = ["Todos", "Ingeniería y Software", "Ciencia", "Literatura", "Economía", "Historia", "Filosofía"];

function Icon({ name, size = 19 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
  };
  return <svg {...common}>{paths[name] || paths.book}</svg>;
}

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [library, setLibrary] = useState(null);
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [contactReady, setContactReady] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    const requests = [bookService.getBooksPage({ available: true, page: 0, size: 8 }), libraryService.getPublicProfile()];
    if (user) requests.push(dashboardService.myProfile());
    Promise.all(requests).then((results) => {
      if (!live) return;
      setBooks(results[0].content || []);
      setLibrary(results[1]);
      if (user) setProfile(results[2]);
    }).catch(() => live && setNotice("No se pudieron cargar algunos datos de la biblioteca.")).finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [user]);

  const visibleBooks = (category === "Todos" ? books : books.filter((book) => book.category?.toLowerCase() === category.toLowerCase())).slice(0, 4);
  const doSearch = (event) => {
    event.preventDefault();
    navigate(`/catalogo${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  };
  const submitContact = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent(`Consulta SmartLibrary de ${contact.name}`);
    const body = encodeURIComponent(`Nombre: ${contact.name}\nCorreo: ${contact.email}\n\n${contact.message}`);
    window.location.href = `mailto:${library?.contactEmail || "biblioteca@smartlibrary.local"}?subject=${subject}&body=${body}`;
    setContactReady(true);
  };
  return <div className="public-home">
    <PublicNav active="inicio" />

    <main className="home-main" id="inicio">
      {notice && <div className="home-notice">{notice}<button onClick={() => setNotice("")}>×</button></div>}
      <section className="home-hero">
        <h1>Tu biblioteca universitaria<br />inteligente y sin fricciones.</h1>
        <p>Busca en el catálogo, verifica disponibilidad en tiempo real y solicita<br className="desktop-break" /> tus préstamos sin papeleo.</p>
        <form className="home-search" onSubmit={doSearch}><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, autor, categoría o ISBN..." /><button>Buscar</button></form>
        <div className="home-categories" aria-label="Filtrar categorías">{categories.map((item) => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
      </section>

      <section className="home-trending" id="catalogo">
        <div className="home-section-heading"><h2>Libros más solicitados</h2><Link to="/catalogo">Ver catálogo completo →</Link></div>
        {loading ? <div className="home-empty">Cargando catálogo...</div> : visibleBooks.length ? <div className="home-book-grid">
          {visibleBooks.map((book, index) => <article className="home-book-card" key={book.id}>
            <div className={`home-book-cover cover-${index % 4}`}>{book.coverUrl ? <img src={book.coverUrl} alt={`Portada de ${book.title}`} /> : <><Icon name="book" size={33} /><span>{book.title}</span></>}</div>
            <div className="home-book-info"><h3>{book.title}</h3><p>{book.author}</p><span className="home-rating">★ {book.rating ?? "4.8"} ({book.ratingCount ?? 0})</span><span className="home-shelf">Disponible: {book.availableCopies} / {book.totalCopies} copias · Estantería {book.shelfLocation || "Por asignar"}</span>
              <Link to={user?.role === "ADMIN" ? "/admin/books" : user?.role === "USER" ? "/user/catalog" : "/login"} className="home-request-button">{user?.role === "ADMIN" ? "Gestionar libro" : "Solicitar Préstamo"}</Link>
            </div>
          </article>)}
        </div> : <div className="home-empty-state"><span className="home-empty-icon"><Icon name="book" size={28} /></span><div><h3>El catálogo está esperando sus primeros libros</h3><p>Cuando agregues libros desde el panel admin aparecerán aquí.</p></div>{user?.role === "ADMIN" && <Link className="home-request-button" to="/admin/books">Agregar libros</Link>}</div>}
      </section>

      <section className="home-how landing-section" id="como-funciona"><span>Cómo funciona</span><h2>El proceso en tres pasos sencillos</h2><div className="home-how-steps"><article><strong>01</strong><div><h3>Busca tu libro</h3><p>Explora el catálogo completo y comprueba ejemplares disponibles en tiempo real.</p></div></article><article><strong>02</strong><div><h3>Solicita al instante</h3><p>Inicia sesión de forma segura y genera tu solicitud con validación inmediata.</p></div></article><article><strong>03</strong><div><h3>Recoge con tu QR</h3><p>Retira el libro en mostrador mostrando tu pase digital desde tu teléfono.</p></div></article></div></section>
      <section className="home-loan-info landing-section" id="prestamos"><div><span>Préstamos</span><h2>Reglas y plazos</h2><p>Consulta las condiciones actuales antes de pedir un libro.</p><div className="loan-rule-grid"><article><strong>Disponibilidad</strong><span>Solo se admiten solicitudes si hay ejemplares disponibles.</span></article><article><strong>Solicitudes activas</strong><span>No puedes duplicar una solicitud pendiente, aprobada o vencida del mismo libro.</span></article><article><strong>Plazo</strong><span>Al aprobarse, tienes 7 días para devolver el libro.</span></article><article><strong>Cancelación y atraso</strong><span>Puedes cancelar solicitudes pendientes. Los préstamos fuera de fecha pasan a estado vencido.</span></article></div><p className="loan-limit-note-inline">El sistema todavía no define un máximo general de libros por usuario.</p></div>{user && <Link to={user.role === "ADMIN" ? "/admin/loans" : "/user/loans"} className="home-request-button">Ver mis préstamos</Link>}{!user && <Link to="/login" className="home-request-button">Iniciar sesión para solicitar</Link>}</section>
      <section className="landing-contact landing-section" id="contacto"><div className="landing-contact-copy"><span>Contacto</span><h2>¿Necesitas ayuda?</h2><p>{library?.libraryName || "SmartLibrary"}{library?.description ? ` · ${library.description}` : ""}</p>{library?.libraryPhone && <p>Teléfono: {library.libraryPhone}</p>}{library?.address && <p>Dirección: {library.address}</p>}<a href={`mailto:${library?.contactEmail || "biblioteca@smartlibrary.local"}`}>{library?.contactEmail || "biblioteca@smartlibrary.local"}</a>{library?.website && <a href={library.website} target="_blank" rel="noreferrer">Sitio web</a>}</div><form onSubmit={submitContact}><label>Nombre<input required value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} /></label><label>Correo electrónico<input required type="email" value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })} /></label><label>Mensaje<textarea required rows="4" value={contact.message} onChange={e => setContact({ ...contact, message: e.target.value })} /></label><button className="home-request-button">Preparar correo</button>{contactReady && <small>Se preparó el mensaje. Si no se abrió tu aplicación de correo, usa la dirección indicada.</small>}</form></section>
      {user && <section className="home-account-strip"><span>Conectado como <strong>{profile?.fullName || user.username}</strong></span>{user.role === "USER" ? <><Link to="/user/loans">Mis préstamos</Link><Link to="/user">Mi pase digital</Link></> : <Link to="/admin">Abrir panel de administración</Link>}</section>}
    </main>
    <footer className="home-footer"><span>SmartLibrary © {new Date().getFullYear()}</span><Link to="/">Inicio</Link><Link to="/catalogo">Catálogo de libros</Link><Link to="/#contacto">Contacto</Link></footer>
  </div>;
}
