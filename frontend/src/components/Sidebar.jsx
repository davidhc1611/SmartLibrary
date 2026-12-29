import publicAsset from "../utils/publicAsset";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import loanService from "../services/loanService";

export default function Sidebar() {
  const { user } = useAuth();
  const [pending, setPending] = useState(0);
  useEffect(() => {
    if (user?.role !== "ADMIN") return undefined;
    let live = true;
    const load = () => loanService.getLoans().then((loans) => live && setPending(loans.filter((loan) => loan.status === "PENDIENTE").length)).catch(() => {});
    load();
    const timer = window.setInterval(load, 60000);
    return () => { live = false; window.clearInterval(timer); };
  }, [user?.role]);

  return <aside className="sidebar">
    <h2 className="sidebar-brand"><img src={publicAsset("smartlibrary-mark.svg")} alt="" />SmartLibrary</h2>
    <ul>
      <li><Link to={user?.role === "ADMIN" ? "/admin" : "/user"}>Inicio</Link></li>
      {user?.role === "ADMIN" && <>
        <li><Link to="/admin/users">Usuarios</Link></li>
        <li><Link to="/admin/books">Libros</Link></li>
        <li><Link to="/admin/loans">Préstamos {pending > 0 ? `(${pending})` : ""}</Link></li>
      </>}
      {user?.role === "USER" && <>
        <li><Link to="/user/catalog">Catálogo</Link></li>
        <li><Link to="/user/loans">Mis préstamos</Link></li>
      </>}
    </ul>
  </aside>;
}
