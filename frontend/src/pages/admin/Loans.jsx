import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import loanService from "../../services/loanService";
import bookService from "../../services/bookService";
import userService from "../../services/userService";
import dashboardService from "../../services/dashboardService";
import { useFetch } from "../../hooks/useFetch";

const fetchData = async () => {
  const [loans, users, books] = await Promise.all([loanService.getLoans(), userService.getUsers(), bookService.getBooks({ size: 100 })]);
  const userById = Object.fromEntries(users.map((u) => [u.id, u]));
  const bookById = Object.fromEntries(books.map((b) => [b.id, b]));
  return loans.map((loan) => ({ ...loan, userName: userById[loan.userId]?.username || loan.userId, bookTitle: bookById[loan.bookId]?.title || loan.bookId }));
};

export default function Loans() {
  const [searchParams] = useSearchParams();
  const { data: loans, loading, error, reload } = useFetch(fetchData, "No se pudieron cargar los préstamos");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useMemo(() => loans.filter((l) => l.status === "PENDIENTE").length, [loans]);
  const searchTerm = (searchParams.get("q") || "").toLocaleLowerCase("es");
  const visibleLoans = useMemo(() => loans.filter(loan => [loan.id, loan.userName, loan.bookTitle, loan.status, loan.loanDate].some(value => String(value || "").toLocaleLowerCase("es").includes(searchTerm))), [loans, searchTerm]);

  const run = async (action) => {
    setActionError(""); setBusy(true);
    try { await action(); reload(); }
    catch (e) { setActionError(e.response?.data || "No se pudo actualizar el préstamo"); }
    finally { setBusy(false); }
  };

  return <div>
    <h1>Control de préstamos {pending > 0 && <span className="badge">{pending} pendientes</span>}</h1>
    <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
      <button className="btn" onClick={() => dashboardService.exportLoans("csv")}>Exportar CSV</button>
      <button className="btn" onClick={() => dashboardService.exportLoans("pdf")}>Exportar PDF</button>
    </div>
    {searchTerm && <p className="muted">Resultados para “{searchParams.get("q")}”: {visibleLoans.length}</p>}
    {loading && <p>Cargando préstamos...</p>}
    {(error || actionError) && <p className="form-error">{actionError || error}</p>}
    {!loading && !error && <table className="data-table">
      <thead><tr><th>ID</th><th>Usuario</th><th>Libro</th><th>Solicitud</th><th>Vence</th><th>Devuelto</th><th>Estado</th><th>Atraso</th><th>Acciones</th></tr></thead>
      <tbody>
        {visibleLoans.length === 0 && <tr><td colSpan={9}>{searchTerm ? "No hay préstamos que coincidan con la búsqueda." : "No hay préstamos registrados."}</td></tr>}
        {visibleLoans.map((l) => <tr key={l.id}>
          <td>{l.id}</td><td>{l.userName}</td><td>{l.bookTitle}</td><td>{l.loanDate || "-"}</td><td>{l.dueDate || "-"}</td><td>{l.returnDate || "-"}</td>
          <td><span className={`badge badge-${(l.status || "").toLowerCase()}`}>{l.status}</span>{l.notes && <small title={l.notes}> Motivo</small>}</td>
          <td>{l.lateDays ?? "-"}</td>
          <td style={{ display: "flex", gap: 6 }}>
            {l.status === "PENDIENTE" && <>
              <button className="btn-link" disabled={busy} onClick={() => run(() => loanService.approveLoan(l.id))}>Aprobar</button>
              <button className="btn-link" disabled={busy} onClick={() => { const reason = window.prompt("Motivo del rechazo (opcional):") ?? null; if (reason !== null) run(() => loanService.rejectLoan(l.id, reason)); }}>Rechazar</button>
            </>}
            {["APROBADO", "VENCIDO"].includes(l.status) && <button className="btn-link" disabled={busy} onClick={() => run(() => loanService.returnBook(l.id))}>Marcar devolución</button>}
          </td>
        </tr>)}
      </tbody>
    </table>}
  </div>;
}
