import publicAsset from "../utils/publicAsset";
import { Link, Outlet, useLocation } from "react-router-dom";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

export default function AuthLayout() {
  const { pathname } = useLocation();
  const isLogin = pathname === "/login";
  const isRegister = ["/register", "/registro"].includes(pathname);
  return <div className="auth-layout auth-reference-layout">
    <header className="auth-topbar">
      <Link className="auth-back-home" to="/">← <span>Volver al inicio</span></Link>
      <Link className="auth-top-brand" to="/"><span aria-hidden="true"><img src={publicAsset("smartlibrary-mark.svg")} alt="" /></span><strong>SmartLibrary</strong><i />Biblioteca Universitaria</Link>
      <span className="auth-top-spacer" />
    </header>
    {isLogin && <main className="auth-container auth-single-card auth-form-card"><Login /></main>}
    {isRegister && <main className="auth-container auth-single-card auth-form-card"><Register /></main>}
    {!isLogin && !isRegister && <main className="auth-container auth-single-card"><Outlet /></main>}
  </div>;
}
