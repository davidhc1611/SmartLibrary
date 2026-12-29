import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import authService from "../../services/authService";

const getError = error => error.response?.data?.detail || error.response?.data?.message || error.response?.data || "No se pudo completar la operación.";

export default function VerifyOtp() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async event => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const response = await authService.verifyOtp({ email, code });
      setSuccess(response.data || "Correo verificado.");
      window.setTimeout(() => navigate("/login"), 900);
    } catch (reason) {
      setError(getError(reason));
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const response = await authService.resendOtp({ email });
      setSuccess(response.data || "Si la cuenta existe y no está verificada, enviamos un código nuevo.");
    } catch (reason) {
      setError(getError(reason));
    } finally {
      setBusy(false);
    }
  };

  return <div className="auth-form-inner">
    <h2>Verificar código OTP</h2>
    <p className="auth-card-subtitle">Confirma tu correo para activar la cuenta.</p>
    <p className="otp-note">¿Usas Docker local? Abre <a href="http://localhost:8025" target="_blank" rel="noreferrer">Mailpit</a> para copiar el código. La bandeja de pruebas no entrega mensajes a Outlook.</p>
    <form onSubmit={handleSubmit} className="auth-form">
      <label htmlFor="verify-email">Correo electrónico</label>
      <input id="verify-email" type="email" autoComplete="email" placeholder="correo@universidad.edu" value={email} onChange={event => setEmail(event.target.value)} required />
      <label htmlFor="verify-code">Código de 6 dígitos</label>
      <input id="verify-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ""))} required />
      {error && <p className="form-error">{error}</p>}
      {success && <p className="form-success">{success}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? "Verificando..." : "Verificar correo"}</button>
      <button className="otp-resend-button" type="button" onClick={resendCode} disabled={busy || !email}>Reenviar código</button>
    </form>
    <p className="auth-switch"><Link to="/login">Volver a iniciar sesión</Link></p>
  </div>;
}
