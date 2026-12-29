import publicAsset from "../utils/publicAsset";
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import libraryService from "../services/libraryService";

export default function PublicNav({ active = "" }) {
  const { user } = useAuth();
  const [library, setLibrary] = useState(null);
  const accountPath = user ? (user.role === "ADMIN" ? "/admin" : "/user") : "/login";
  useEffect(() => {
    let live = true;
    libraryService.getPublicProfile().then(profile => live && setLibrary(profile)).catch(() => {});
    return () => { live = false; };
  }, []);

  return <header className="home-nav site-nav">
    <Link to="/" className="home-brand"><span className="brand-mark" aria-hidden="true">{library?.logoData ? <img src={library.logoData} alt="" /> : <img src={publicAsset("smartlibrary-mark.svg")} alt="" />}</span><span>{library?.libraryName || "SmartLibrary"}</span></Link>
    <nav className="home-nav-links" aria-label="Navegación principal">
      <NavLink className={active === "inicio" ? "active" : ""} to="/">Inicio</NavLink>
      <NavLink className={active === "catalogo" ? "active" : ""} to="/catalogo">Catálogo</NavLink>
      <a href="/#como-funciona">Cómo funciona</a>
      <a href="/#prestamos">Préstamos</a>
      <a href="/#contacto">Contacto</a>
    </nav>
    <div className="site-nav-actions">
      {user && <span className="site-nav-user">{user.username}</span>}
      <Link className="site-login-link" to={user ? accountPath : "/login"}>{user ? "Mi panel" : "Iniciar sesión"}</Link>
      <Link className="home-login-button" to={user ? accountPath : "/registro"}>{user ? "Abrir panel" : "Crear cuenta"}</Link>
    </div>
  </header>;
}
