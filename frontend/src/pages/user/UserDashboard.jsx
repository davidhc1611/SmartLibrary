import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../../hooks/useAuth";
import dashboardService from "../../services/dashboardService";
import bookService from "../../services/bookService";

const daysUntil = date => Math.ceil((new Date(`${date}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
const statusLabel = status => ({ PENDIENTE: "Pendiente", APROBADO: "En préstamo", VENCIDO: "Vencido", DEVUELTO: "Devuelto", RECHAZADO: "Rechazado", CANCELADO: "Cancelado" }[status] || status);

export default function UserDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const [me, data, catalog] = await Promise.all([dashboardService.myProfile(), dashboardService.userMetrics(), bookService.getBooks({ size: 100 })]);
        if (!live) return;
        setProfile(me);
        setMetrics(data);
        setBooks(catalog);
        setError("");
      } catch {
        if (live) setError("No se pudieron cargar tus datos. Intenta actualizar la página.");
      } finally {
        if (live) setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, 60000);
    return () => { live = false; window.clearInterval(timer); };
  }, []);

  const bookMap = useMemo(() => Object.fromEntries(books.map(book => [book.id, book])), [books]);
  const loans = metrics?.history || [];
  const activeLoans = loans.filter(loan => ["APROBADO", "VENCIDO"].includes(loan.status));
  const current = [...loans.filter(loan => ["PENDIENTE", "APROBADO", "VENCIDO"].includes(loan.status))].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  }).slice(0, 5);
  const nextDue = activeLoans.filter(loan => loan.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const nextDueDays = nextDue ? daysUntil(nextDue.dueDate) : null;
  const dueText = nextDueDays === null ? "Sin fecha" : nextDueDays < 0 ? `${Math.abs(nextDueDays)} ${Math.abs(nextDueDays) === 1 ? "día vencido" : "días vencidos"}` : nextDueDays === 0 ? "Hoy" : `${nextDueDays} ${nextDueDays === 1 ? "día" : "días"}`;
  const displayName = profile?.fullName || user?.username || "Usuario";
  const passCode = profile?.id ? `LIB-${new Date().getFullYear()}-${String(profile.id).padStart(4, "0")}` : "";

  return <div className="user-dashboard-page">
    <div className="user-page-heading"><div><h1>Bienvenido, {displayName.split(" ")[0]}</h1><p>Resumen de tus lecturas, plazos de entrega y estado de cuenta</p></div><Link to="/user/profile" className="user-profile-shortcut">♙ Mi perfil</Link></div>
    {loading && <p className="admin-loading">Cargando tus datos...</p>}
    {error && <p className="admin-error">{error}</p>}
    {metrics && <>
      <section className="user-metrics">
        <article><span>▤</span><strong>{metrics.activeLoans}</strong><small>Préstamos Activos</small></article>
        <article><span>◷</span><strong>{dueText}</strong><small>Próximo Vencimiento</small>{nextDue && <em>{nextDue.dueDate}</em>}</article>
        <article><span>▣</span><strong>{metrics.pendingRequests}</strong><small>Solicitudes Pendientes</small></article>
        <article><span>✓</span><strong>{loans.filter(loan => loan.status === "DEVUELTO").length}</strong><small>Libros Devueltos</small></article>
      </section>
      <div className="user-dashboard-grid">
        <section className="admin-panel user-loans-panel"><header><div><h2>Mis Préstamos y Fechas Límite</h2><p>Revisa estados y evita atrasos devolviendo a tiempo</p></div><Link to="/user/loans">Ver historial →</Link></header>
          <div className="admin-table-wrap"><table><thead><tr><th>Libro</th><th>Fecha solicitud</th><th>Vencimiento</th><th>Estado</th><th>Acción</th></tr></thead><tbody>
            {current.map(loan => {
              const book = bookMap[loan.bookId];
              const remaining = loan.dueDate ? daysUntil(loan.dueDate) : null;
              return <tr key={loan.id}><td><span className="user-loan-book">{book?.coverUrl ? <img src={book.coverUrl} alt="" /> : <span>▤</span>}</span><strong>{book?.title || `Libro ${loan.bookId}`}</strong></td><td>{loan.loanDate || "—"}</td><td>{loan.dueDate || "Esperando aprobación"}{remaining !== null && <small>{remaining < 0 ? `${Math.abs(remaining)} días de atraso` : remaining === 0 ? "Vence hoy" : `Quedan ${remaining} días`}</small>}</td><td><span className={`user-loan-status status-${(loan.status || "").toLowerCase()}`}>{statusLabel(loan.status)}</span></td><td><Link to="/user/loans">Ver detalle</Link></td></tr>;
            })}
            {!current.length && <tr><td colSpan="5" className="admin-no-data">Todavía no tienes préstamos. Explora el catálogo para solicitar un libro.</td></tr>}
          </tbody></table></div>
          <Link className="admin-panel-footer" to="/user/loans">Ver historial completo de préstamos y devoluciones →</Link>
        </section>
        <aside className="user-right-column">
          <section className="admin-panel user-pass-card" id="pase-qr"><header><h2>Mi Pase Digital (QR)</h2><Link to="/user/pass">Ver pase</Link></header>{profile ? <><div className="user-pass-qr"><QRCodeSVG value={JSON.stringify({ code: passCode, userId: profile.id })} size={112} level="M" title="Pase digital de biblioteca" /></div><strong>{passCode}</strong><p>Presenta este código al recoger tus libros.</p></> : <p>Cargando tu pase...</p>}<Link className="admin-panel-footer" to="/user/pass">Abrir pase digital →</Link></section>
          <section className="admin-panel user-rules-card"><h2>Reglas de préstamo</h2><ul><li>El plazo de devolución es de 7 días desde la aprobación.</li><li>Solo puedes solicitar ejemplares disponibles.</li><li>Puedes cancelar una solicitud mientras esté pendiente.</li><li>El sistema no registra cobros de multas monetarias.</li></ul><Link to="/prestamos">Ver condiciones completas →</Link></section>
        </aside>
      </div>
    </>}
  </div>;
}
