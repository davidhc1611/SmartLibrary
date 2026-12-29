import { useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Link } from "react-router-dom";
import dashboardService from "../../services/dashboardService";
import loanService from "../../services/loanService";
import bookService from "../../services/bookService";
import userService from "../../services/userService";
import { useFetch } from "../../hooks/useFetch";

const loadDashboard = async () => {
  const [metrics, loans, users, books] = await Promise.all([
    dashboardService.adminMetrics(), loanService.getLoans(), userService.getUsers(), bookService.getBooks({ size: 100 }),
  ]);
  const userMap = Object.fromEntries(users.map(item => [item.id, item]));
  const bookMap = Object.fromEntries(books.map(item => [item.id, item]));
  const detailedLoans = loans.map(loan => ({ ...loan, userName: userMap[loan.userId]?.fullName || userMap[loan.userId]?.username || `Usuario ${loan.userId}`, bookTitle: bookMap[loan.bookId]?.title || `Libro ${loan.bookId}` }));
  const returned = loans.filter(loan => loan.status === "DEVUELTO");
  const onTime = returned.length ? Math.round(returned.filter(loan => !loan.lateDays || loan.lateDays === 0).length * 1000 / returned.length) / 10 : 0;
  return { metrics: { ...metrics, onTimeRate: onTime }, loans: detailedLoans, books };
};

export default function AdminDashboard() {
  const { data, loading, error, reload } = useFetch(loadDashboard, "No se pudo cargar el panel de administración");
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const stats = data?.metrics;
  const pending = useMemo(() => (data?.loans || []).filter(loan => loan.status === "PENDIENTE"), [data]);
  const latestBooks = useMemo(() => [...(data?.books || [])].sort((a, b) => b.id - a.id).slice(0, 4), [data]);
  const chart = useMemo(() => Object.entries(stats?.loansByMonth || {}).sort(([a], [b]) => a.localeCompare(b)).slice(-6).map(([month, total]) => ({ month: month.slice(5), total })), [stats]);

  const decide = async (loan, approve) => {
    setActionError("");
    setBusyId(loan.id);
    try {
      if (approve) await loanService.approveLoan(loan.id);
      else {
        const reason = window.prompt("Motivo del rechazo (opcional):");
        if (reason === null) return;
        await loanService.rejectLoan(loan.id, reason);
      }
      reload();
    } catch (exception) {
      setActionError(exception.response?.data || "No se pudo actualizar la solicitud.");
    } finally {
      setBusyId(null);
    }
  };

  return <div className="admin-dashboard">
    <div className="admin-heading"><div><h1>Panel de Administración</h1><p>Resumen general de la biblioteca</p></div></div>
    {loading && <p className="admin-loading">Cargando datos...</p>}
    {(error || actionError) && <p className="admin-error">{actionError || error}</p>}
    {stats && <>
      <section className="admin-metrics" id="admin-stats">
        <article><span className="admin-metric-icon">▤</span><strong>{stats.books.toLocaleString("es-PE")}</strong><small>Libros en Catálogo</small></article>
        <article><span className="admin-metric-icon">⇢</span><strong>{stats.activeLoans.toLocaleString("es-PE")}</strong><small>Préstamos Activos</small></article>
        <article className={stats.pending ? "needs-attention" : ""}><span className="admin-metric-icon">△</span><strong>{stats.pending.toLocaleString("es-PE")}</strong><small>Solicitudes Pendientes</small>{stats.pending > 0 && <em>Requiere atención</em>}</article>
        <article><span className="admin-metric-icon">♙</span><strong>{stats.users.toLocaleString("es-PE")}</strong><small>Usuarios Registrados</small></article>
        <article><span className="admin-metric-icon">✓</span><strong>{stats.onTimeRate.toFixed(1)}%</strong><small>Devoluciones a Tiempo</small></article>
      </section>
      <div className="admin-content-grid">
        <section className="admin-panel admin-requests"><header><h2>Solicitudes Pendientes de Préstamo ({pending.length})</h2><Link to="/admin/loans">Ver todas →</Link></header>
          <div className="admin-table-wrap"><table><thead><tr><th>Usuario</th><th>Libro</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
            {pending.slice(0, 5).map(loan => <tr key={loan.id}><td><span className="admin-person-avatar">{loan.userName.slice(0, 1).toUpperCase()}</span><strong>{loan.userName}</strong></td><td>{loan.bookTitle}</td><td>{loan.loanDate || "—"}</td><td><span className="admin-status">Pendiente</span></td><td className="admin-row-actions"><button disabled={busyId === loan.id} onClick={() => decide(loan, true)}>Aprobar ✓</button><button className="reject" disabled={busyId === loan.id} onClick={() => decide(loan, false)}>Rechazar ×</button></td></tr>)}
            {!pending.length && <tr><td className="admin-no-data" colSpan="5">No hay solicitudes pendientes.</td></tr>}
          </tbody></table></div>
          <Link className="admin-panel-footer" to="/admin/loans">Ver todas las solicitudes ({pending.length}) →</Link>
        </section>
        <div className="admin-right-column">
          <section className="admin-panel admin-recent-books"><header><h2>Últimos Libros Agregados</h2><Link to="/admin/books">Ver inventario</Link></header><div className="admin-table-wrap"><table><thead><tr><th>Nombre</th><th>Stock</th><th>Estantería</th><th></th></tr></thead><tbody>
            {latestBooks.map(book => <tr key={book.id}><td><span className="admin-book-thumb">{book.coverUrl ? <img src={book.coverUrl} alt="" /> : "▤"}</span>{book.title}</td><td>{book.availableCopies}/{book.totalCopies}</td><td>{book.shelfLocation || "—"}</td><td><Link to="/admin/books">Editar</Link></td></tr>)}
            {!latestBooks.length && <tr><td className="admin-no-data" colSpan="4">Aún no hay libros.</td></tr>}
          </tbody></table></div></section>
          <section className="admin-panel admin-usage"><header><h2>Estadísticas de Uso</h2></header><div className="admin-usage-grid"><div className="admin-chart-card"><strong>Préstamos Mensuales</strong>{chart.length ? <div className="admin-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><defs><linearGradient id="adminLoansFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4285ff" stopOpacity={0.45}/><stop offset="100%" stopColor="#4285ff" stopOpacity={0.02}/></linearGradient></defs><XAxis dataKey="month" hide/><Tooltip contentStyle={{ background: "#101b4d", border: "1px solid #334983", color: "#fff" }}/><Area dataKey="total" type="monotone" stroke="#5796ff" strokeWidth={2} fill="url(#adminLoansFill)"/></AreaChart></ResponsiveContainer></div> : <p>Sin préstamos registrados.</p>}</div><div className="admin-rate-card"><span className="admin-rate-ring" style={{ "--rate": `${stats.onTimeRate}%` }} /><strong>{stats.onTimeRate.toFixed(1)}%</strong><small>Devoluciones a tiempo</small></div><div className="admin-mini-stats"><strong>{stats.activeLoans}</strong><small>Préstamos activos</small><strong className="overdue-number">{stats.overdue}</strong><small>Préstamos vencidos</small></div></div></section>
        </div>
      </div>
    </>}
  </div>;
}
