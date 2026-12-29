import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../../services/authService";

export default function Register() {
  const [form, setForm] = useState({ fullName: "", username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const handleChange = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async event => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (form.password !== form.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = { fullName: form.fullName, username: form.username, email: form.email, password: form.password };
      const response = await authService.register(payload);
      const message = typeof response.data === "string" ? response.data : "";
      if (message.toLowerCase().includes("ya existe")) {
        setError(message);
        return;
      }
      setSuccess(message.includes("no pudimos enviar") ? message : "Cuenta creada. En Docker local, abre Mailpit en localhost:8025 para ver el código; no se reenvía a Outlook automáticamente.");
      setTimeout(() => navigate(`/verify?email=${encodeURIComponent(form.email)}`), 1200);
    } catch {
      setError("No se pudo completar el registro. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return <div className="auth-form-inner">
    <h2>Crear Cuenta</h2>
    <p className="auth-card-subtitle">Regístrate como usuario para solicitar libros</p>
    <form onSubmit={handleSubmit} className="auth-form">
      <label htmlFor="register-name">Nombre completo</label>
      <input id="register-name" name="fullName" autoComplete="name" placeholder="Ej. Carlos Mendoza" value={form.fullName} onChange={handleChange} required />
      <label htmlFor="register-username">Nombre de usuario</label>
      <input id="register-username" name="username" autoComplete="username" placeholder="Ej. carlos_m98" value={form.username} onChange={handleChange} required />
      <label htmlFor="register-email">Correo electrónico</label>
      <input id="register-email" name="email" type="email" autoComplete="email" placeholder="correo@universidad.edu" value={form.email} onChange={handleChange} required />
      <label htmlFor="register-password">Contraseña</label>
      <input id="register-password" name="password" type="password" autoComplete="new-password" placeholder="Crea una contraseña" value={form.password} onChange={handleChange} required minLength={8} />
      <label htmlFor="register-confirm">Confirmar contraseña</label>
      <input id="register-confirm" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repite tu contraseña" value={form.confirmPassword} onChange={handleChange} required minLength={8} />
      <p className="otp-note">Se enviará un código OTP a tu correo para verificar tu cuenta.</p>
      {error && <p className="form-error">{error}</p>}
      {success && <p className="form-success">{success}</p>}
      <button className="btn" type="submit" disabled={submitting}>{submitting ? "Registrando..." : "Registrarse"}</button>
    </form>
    <p className="auth-terms">Al registrarte, aceptas los términos y condiciones de la biblioteca.</p>
    <p className="auth-switch">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
  </div>;
}
