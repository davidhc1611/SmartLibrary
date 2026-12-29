import { useState } from "react";
import loanService from "../../services/loanService";
import bookService from "../../services/bookService";
import { useFetch } from "../../hooks/useFetch";

const fetchMyLoans = async () => {
  const [loans, books] = await Promise.all([loanService.getMyLoans(), bookService.getBooks({ size: 100 }).catch(() => [])]);
  const titles = Object.fromEntries(books.map((book) => [book.id, book.title]));
  return loans.map((loan) => ({ ...loan, bookTitle: titles[loan.bookId] || loan.bookId }));
};

export default function MyLoans() {
  const { data: loans, loading, error, reload } = useFetch(fetchMyLoans, "No se pudieron cargar tus préstamos");
  const [actionError, setActionError] = useState("");
  const cancel = async (id) => {
    setActionError("");
    try { await loanService.cancelLoan(id); reload(); }
    catch (e) { setActionError(e.response?.data || "No se pudo cancelar la solicitud"); }
  };
  return <div>
    <h1>Mis préstamos</h1>{loading && <p>Cargando préstamos...</p>}
    {(error || actionError) && <p className="form-error">{actionError || error}</p>}
    {!loading && !error && <table className="data-table">
      <thead><tr><th>Libro</th><th>Solicitud</th><th>Vence</th><th>Devuelto</th><th>Estado</th><th>Atraso</th><th></th></tr></thead>
      <tbody>
        {loans.length === 0 && <tr><td colSpan={7}>Aún no tienes préstamos.</td></tr>}
        {loans.map((loan) => <tr key={loan.id}>
          <td>{loan.bookTitle}</td><td>{loan.loanDate}</td><td>{loan.dueDate || "-"}</td><td>{loan.returnDate || "-"}</td>
          <td><span className={`badge badge-${(loan.status || "").toLowerCase()}`}>{loan.status}</span>{loan.notes && <small> — {loan.notes}</small>}</td>
          <td>{loan.lateDays ?? "-"}</td>
          <td>{loan.status === "PENDIENTE" && <button className="btn-link" onClick={() => cancel(loan.id)}>Cancelar</button>}</td>
        </tr>)}
      </tbody>
    </table>}
  </div>;
}
