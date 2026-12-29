import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [otpRequired, setOtpRequired] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = otpRequired
        ? await authService.verifyLoginOtp({ username, code: otpCode })
        : await authService.login({ username, password });
      const { token, username: name, role, message } = response.data;
      if (response.data.otpRequired) {
        setOtpRequired(true);
        setError(message || "Ingresa el código enviado a tu correo.");
        return;
      }
      if (!token) {
        setError(message || "No se pudo iniciar sesión");
        return;
      }
      login(token, { username: name, role });
      navigate(role === "ADMIN" ? "/admin" : "/user");
    } catch {
      setError("No se pudo conectar con el servidor. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return <div className="auth-form-inner">
    <h2>Iniciar Sesión</h2>
    <p className="auth-card-subtitle">Ingresa para gestionar tus libros y préstamos</p>
    <form onSubmit={handleLogin} className="auth-form">
      <label htmlFor="login-username">Correo electrónico o usuario</label>
      <input id="login-username" autoComplete="username" placeholder="correo@universidad.edu" value={username} onChange={event => setUsername(event.target.value)} required disabled={otpRequired} />
      {!otpRequired ? <><label htmlFor="login-password">Contraseña</label><input id="login-password" autoComplete="current-password" type="password" placeholder="Tu contraseña" value={password} onChange={event => setPassword(event.target.value)} required /></> : <><label htmlFor="login-otp">Código de verificación</label><input id="login-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="Código de 6 dígitos" value={otpCode} onChange={event => setOtpCode(event.target.value.replace(/\D/g, ""))} required /></>}
      {error && <p className="form-error">{error}</p>}
      <button className="btn" type="submit" disabled={submitting}>{submitting ? "Validando..." : otpRequired ? "Verificar e ingresar" : "Ingresar"}</button>
    </form>
    {otpRequired && <button className="auth-switch" type="button" onClick={() => { setOtpRequired(false); setOtpCode(""); setError(""); }}>Volver a contraseña</button>}
    <p className="auth-switch">¿No tienes cuenta? <Link to="/registro">Crea una cuenta</Link></p>
  </div>;
}
