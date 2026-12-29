import publicAsset from "../utils/publicAsset";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import loanService from "../services/loanService";
import libraryService from "../services/libraryService";
import dashboardService from "../services/dashboardService";

const daysUntilDue = dueDate => Math.ceil((new Date(`${dueDate}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
const needsDueNotice = loan => loan.status === "VENCIDO" || (loan.status === "APROBADO" && loan.dueDate && daysUntilDue(loan.dueDate) <= 3);

export default function UserDashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loans, setLoans] = useState([]);
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const pending = loans.filter(loan => loan.status === "PENDIENTE").length;
  const dueSoon = loans.filter(needsDueNotice).length;
  const notices = loans.filter(loan => loan.status === "PENDIENTE" || needsDueNotice(loan));
  const notificationCount = pending + dueSoon;
  const displayName = profile?.fullName || user?.username || "Usuario";

  useEffect(() => {
    let live = true;
    const load = () => loanService.getMyLoans().then(result => live && setLoans(result)).catch(() => {});
    load();
    const timer = window.setInterval(load, 60000);
    return () => { live = false; window.clearInterval(timer); };
  }, [location.pathname]);
  useEffect(() => {
    let live = true;
    const loadProfile = () => Promise.all([libraryService.getPublicProfile(), dashboardService.myProfile()]).then(([library, me]) => {
      if (live) setProfile({ ...me, libraryName: library.libraryName, logoData: library.logoData });
    }).catch(() => {});
    loadProfile();
    window.addEventListener("user-profile-updated", loadProfile);
    return () => { live = false; window.removeEventListener("user-profile-updated", loadProfile); };
  }, []);

  const submitSearch = event => {
    event.preventDefault();
    navigate(`/user/catalog${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`);
  };
  const date = new Date();

  return <div className="admin-shell user-shell">
    <aside className="admin-sidebar user-sidebar">
      <Link className="admin-brand" to="/user"><span aria-hidden="true">{profile?.logoData ? <img src={profile.logoData} alt="" /> : <img src={publicAsset("smartlibrary-mark.svg")} alt="" />}</span><div><strong>{profile?.libraryName || "SmartLibrary"}</strong><small>Panel de Usuario</small></div></Link>
      <nav aria-label="Menú de usuario">
        <NavLink end to="/user"><span>⌂</span>Inicio</NavLink>
        <NavLink to="/user/catalog"><span>⌕</span>Explorar Catálogo</NavLink>
        <NavLink to="/user/loans"><span>▣</span>Mis Préstamos{pending > 0 && <b>{pending}</b>}</NavLink>
        <NavLink to="/user/favorites"><span>♡</span>Favoritos</NavLink>
        <NavLink to="/user/pass"><span>▦</span>Mi Pase QR</NavLink>
        <NavLink to="/user/profile"><span>♙</span>Mi Perfil</NavLink>
      </nav>
      <div className="admin-sidebar-bottom"><Link to="/user/profile" className="admin-current-user"><span>{profile?.avatarData ? <img src={profile.avatarData} alt="" /> : <span className="user-avatar-fallback">{displayName.slice(0, 1).toUpperCase()}</span>}</span><div><strong>{displayName}</strong><small>Estudiante (USER)</small></div></Link><button onClick={logout}><span>↪</span>Cerrar sesión</button></div>
    </aside>
    <div className="admin-workspace">
      <header className="admin-topbar user-topbar">
        <div className="admin-mobile-brand"><img src={publicAsset("smartlibrary-mark.svg")} alt="" /> {profile?.libraryName || "SmartLibrary"}</div><div className="admin-top-spacer" />
        <form className="admin-top-search user-search" onSubmit={submitSearch}><span>⌕</span><input aria-label="Buscar libros o autores" placeholder="Buscar libros, autores..." value={search} onChange={event => setSearch(event.target.value)} /></form>
        <div className="admin-notification-wrap"><button className="admin-notification" onClick={() => setNotificationsOpen(open => !open)} aria-label={`${notificationCount} notificaciones`} aria-expanded={notificationsOpen}>♧{notificationCount > 0 && <b>{notificationCount}</b>}</button>{notificationsOpen && <div className="admin-notification-popover"><header><strong>Actividad de préstamos</strong><span>{notificationCount}</span></header>{notices.slice(0, 5).map(loan => <Link key={loan.id} to="/user/loans" onClick={() => setNotificationsOpen(false)}><span>{loan.status === "PENDIENTE" ? "Solicitud pendiente" : loan.status === "VENCIDO" || daysUntilDue(loan.dueDate) < 0 ? "Préstamo vencido" : "Próximo vencimiento"}</span><small>Préstamo #{loan.id}{loan.dueDate ? ` · vence ${loan.dueDate}` : ""}</small></Link>)}{notificationCount === 0 && <p>No tienes avisos pendientes.</p>}<Link className="admin-notification-all" to="/user/loans" onClick={() => setNotificationsOpen(false)}>Ver mis préstamos →</Link></div>}</div>
        <time className="admin-date" dateTime={date.toISOString()}>▣ {new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", year: "numeric" }).format(date)}</time>
        <Link to="/user/catalog" className="admin-add-book">▤ Explorar Catálogo</Link>
      </header>
      <main className="admin-page"><Outlet key={`${location.pathname}${location.search}`} /></main>
    </div>
  </div>;
}
