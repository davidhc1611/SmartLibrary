import { useEffect, useState } from "react";
import userService from "../../services/userService";
import { compressProfileImage } from "../../utils/profileImage";
import { useAuth } from "../../hooks/useAuth";

const errorMessage = error => error.response?.data?.message || error.response?.data?.detail || error.response?.data || error.message || "No se pudo completar la operación.";
const initialForm = { fullName: "", username: "", phone: "", avatarData: "", notifyApprovals: true, notifyDueSoon: true, notifyFines: true };

export default function UserProfile() {
  const { login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [emailChange, setEmailChange] = useState({ email: "", code: "" });
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorRequested, setTwoFactorRequested] = useState(false);
  const [twoFactorPassword, setTwoFactorPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let live = true;
    userService.getProfile().then(data => {
      if (!live) return;
      setProfile(data);
      setForm({ fullName: data.fullName || "", username: data.username || "", phone: data.phone || "", avatarData: data.avatarData || "", notifyApprovals: data.notifyApprovals ?? true, notifyDueSoon: data.notifyDueSoon ?? true, notifyFines: data.notifyFines ?? true });
      setEmailChange(current => ({ ...current, email: data.pendingEmail || "" }));
    }).catch(reason => live && setError(errorMessage(reason))).finally(() => live && setLoading(false));
    return () => { live = false; };
  }, []);

  const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));
  const selectAvatar = async event => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    try { const avatarData = await compressProfileImage(file); setForm(current => ({ ...current, avatarData })); }
    catch (reason) { setError(errorMessage(reason)); }
  };

  const saveProfile = async event => {
    event.preventDefault();
    setSaving(true); setError(""); setSuccess("");
    try {
      const saved = await userService.updateProfile(form);
      setProfile(saved);
      setForm({ fullName: saved.fullName || "", username: saved.username || "", phone: saved.phone || "", avatarData: saved.avatarData || "", notifyApprovals: saved.notifyApprovals, notifyDueSoon: saved.notifyDueSoon, notifyFines: saved.notifyFines });
      if (saved.token) login(saved.token, { username: saved.username, role: saved.role });
      window.dispatchEvent(new Event("user-profile-updated"));
      setSuccess("Se guardaron tus datos y preferencias.");
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setSaving(false); }
  };

  const changePassword = async event => {
    event.preventDefault(); setError(""); setSuccess("");
    if (passwords.newPassword !== passwords.confirmPassword) { setError("La confirmación no coincide con la nueva contraseña."); return; }
    setChangingPassword(true);
    try {
      const message = await userService.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" }); setSuccess(message || "Contraseña actualizada correctamente.");
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setChangingPassword(false); }
  };

  const requestEmailCode = async event => {
    event.preventDefault(); setError(""); setSuccess(""); setBusy(true);
    try { const message = await userService.requestEmailChange(emailChange.email); setEmailCodeSent(true); setSuccess(message); }
    catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  };

  const confirmEmail = async event => {
    event.preventDefault(); setError(""); setSuccess(""); setBusy(true);
    try {
      const saved = await userService.confirmEmailChange(emailChange);
      setProfile(saved); setEmailCodeSent(false); setEmailChange({ email: "", code: "" });
      window.dispatchEvent(new Event("user-profile-updated")); setSuccess("Correo actualizado y verificado.");
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  };

  const enableTwoFactor = async () => {
    setBusy(true); setError(""); setSuccess("");
    try { const message = await userService.requestTwoFactorCode(); setTwoFactorRequested(true); setSuccess(message); }
    catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  };

  const confirmTwoFactor = async event => {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try { const saved = await userService.updateTwoFactor({ enabled: true, code: twoFactorCode }); setProfile(saved); setTwoFactorCode(""); setTwoFactorRequested(false); setSuccess("Verificación en dos pasos activada."); }
    catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  };

  const disableTwoFactor = async event => {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try { const saved = await userService.updateTwoFactor({ enabled: false, currentPassword: twoFactorPassword }); setProfile(saved); setTwoFactorPassword(""); setSuccess("Verificación en dos pasos desactivada."); }
    catch (reason) { setError(errorMessage(reason)); }
    finally { setBusy(false); }
  };

  if (loading) return <div className="user-extra-page"><p className="admin-loading">Cargando perfil...</p></div>;
  if (!profile) return <div className="user-extra-page"><p className="admin-error">{error || "No se pudo cargar tu perfil."}</p></div>;

  const initial = (profile.fullName || profile.username || "U").slice(0, 1).toUpperCase();
  return <div className="user-extra-page user-profile-page">
    <div className="user-page-heading"><div><h1>Mi Perfil</h1><p>Administra tus datos, acceso y preferencias de avisos.</p></div></div>
    {error && <p className="admin-error">{error}</p>}{success && <p className="admin-profile-success">{success}</p>}
    <form className="admin-panel user-profile-edit" onSubmit={saveProfile}>
      <header className="user-profile-edit-heading"><div className="user-profile-avatar">{form.avatarData ? <img src={form.avatarData} alt="Foto de perfil" /> : initial}</div><div><h2>{profile.fullName}</h2><p>@{profile.username}</p><small>{profile.role === "USER" ? "Usuario de biblioteca" : profile.role}</small></div></header>
      <div className="user-avatar-actions"><label className="profile-file-button">Cambiar foto<input type="file" accept="image/png,image/jpeg,image/webp" onChange={selectAvatar} /></label>{form.avatarData && <button className="profile-remove-logo" type="button" onClick={() => setForm(current => ({ ...current, avatarData: "" }))}>Quitar foto</button>}<small>PNG, JPG o WebP. Se reduce automáticamente a menos de 900 KB.</small></div>
      <div className="profile-fields user-profile-fields"><label>Nombre y apellidos<input name="fullName" value={form.fullName} onChange={updateField} required maxLength="255" /></label><label>Nombre de usuario<input name="username" value={form.username} onChange={updateField} required minLength="3" maxLength="40" /></label><label>Teléfono / WhatsApp<input name="phone" type="tel" value={form.phone} onChange={updateField} maxLength="40" placeholder="+51 ..." /></label><label>Correo electrónico<input value={profile.email || ""} disabled /></label></div>
      {profile.pendingEmail && <p className="user-profile-note">Cambio pendiente: confirma el código enviado a {profile.pendingEmail}.</p>}
      <section className="user-notification-settings"><h3>Preferencias de notificaciones</h3><label><input type="checkbox" name="notifyApprovals" checked={form.notifyApprovals} onChange={updateField} /> Avisos cuando cambie el estado de mis préstamos</label><label><input type="checkbox" name="notifyDueSoon" checked={form.notifyDueSoon} onChange={updateField} /> Aviso por correo 24 horas antes del vencimiento</label><label><input type="checkbox" name="notifyFines" checked={form.notifyFines} onChange={updateField} /> Avisos de multas, si la biblioteca registra alguna</label><small>Las preferencias se aplican a correo. WhatsApp necesita conectar un proveedor de mensajería.</small></section>
      <button className="admin-add-book user-save-profile" type="submit" disabled={saving}>{saving ? "Guardando..." : "Guardar perfil y preferencias"}</button>
    </form>
    <section className="admin-panel user-security-section"><header><div><h2>Correo electrónico</h2><p>El nuevo correo se activa después de confirmar el código.</p></div></header><form className="profile-fields" onSubmit={emailCodeSent ? confirmEmail : requestEmailCode}><label>Nuevo correo electrónico<input type="email" value={emailChange.email} onChange={event => setEmailChange(current => ({ ...current, email: event.target.value }))} placeholder="nuevo@correo.com" required /></label>{emailCodeSent && <label>Código OTP<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={emailChange.code} onChange={event => setEmailChange(current => ({ ...current, code: event.target.value.replace(/\D/g, "") }))} required /></label>}<button className="admin-add-book user-save-profile" type="submit" disabled={busy}>{busy ? "Procesando..." : emailCodeSent ? "Confirmar nuevo correo" : "Enviar código al nuevo correo"}</button></form></section>
    <section className="admin-panel user-security-section"><header><div><h2>Verificación en dos pasos (OTP)</h2><p>{profile.twoFactorEnabled ? "Al iniciar sesión se pedirá un código enviado a tu correo." : "Añade un código por correo después de tu contraseña."}</p></div><span className={`user-setting-state ${profile.twoFactorEnabled ? "is-on" : ""}`}>{profile.twoFactorEnabled ? "Activada" : "Desactivada"}</span></header>{!profile.twoFactorEnabled && !twoFactorRequested && <button className="admin-add-book user-save-profile" type="button" disabled={busy} onClick={enableTwoFactor}>Activar verificación en dos pasos</button>}{twoFactorRequested && <form className="user-inline-security" onSubmit={confirmTwoFactor}><label>Código enviado a {profile.email}<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={twoFactorCode} onChange={event => setTwoFactorCode(event.target.value.replace(/\D/g, ""))} required /></label><button className="admin-add-book user-save-profile" type="submit" disabled={busy}>Confirmar y activar</button></form>}{profile.twoFactorEnabled && <form className="user-inline-security" onSubmit={disableTwoFactor}><label>Contraseña actual para desactivar<input type="password" autoComplete="current-password" value={twoFactorPassword} onChange={event => setTwoFactorPassword(event.target.value)} required /></label><button className="user-danger-action" type="submit" disabled={busy}>Desactivar OTP</button></form>}</section>
    <form className="admin-panel user-password-form" onSubmit={changePassword}><header><div><h2>Cambiar contraseña</h2><p>Usa una contraseña nueva de al menos 8 caracteres.</p></div></header><div className="profile-fields"><label>Contraseña actual<input type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={event => setPasswords(current => ({ ...current, currentPassword: event.target.value }))} required /></label><label>Nueva contraseña<input type="password" autoComplete="new-password" minLength={8} maxLength={72} value={passwords.newPassword} onChange={event => setPasswords(current => ({ ...current, newPassword: event.target.value }))} required /></label><label>Confirmar nueva contraseña<input type="password" autoComplete="new-password" minLength={8} maxLength={72} value={passwords.confirmPassword} onChange={event => setPasswords(current => ({ ...current, confirmPassword: event.target.value }))} required /></label></div><button className="admin-add-book user-save-profile" type="submit" disabled={changingPassword}>{changingPassword ? "Actualizando..." : "Actualizar contraseña"}</button></form>
  </div>;
}
