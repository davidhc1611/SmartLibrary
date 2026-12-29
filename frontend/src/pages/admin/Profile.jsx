import publicAsset from "../../utils/publicAsset";
import { useEffect, useState } from "react";
import libraryService from "../../services/libraryService";

const emptyProfile = {
  fullName: "", email: "", phone: "", libraryName: "SmartLibrary", contactEmail: "biblioteca@smartlibrary.local",
  libraryPhone: "", address: "", website: "", description: "Biblioteca universitaria", logoData: "",
};

export default function AdminProfile() {
  const [form, setForm] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let live = true;
    libraryService.getAdminProfile().then(profile => live && setForm({ ...emptyProfile, ...profile })).catch(() => live && setError("No se pudo cargar el perfil." )).finally(() => live && setLoading(false));
    return () => { live = false; };
  }, []);

  const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const selectLogo = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen debe pesar menos de 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      setForm(current => ({ ...current, logoData: String(reader.result) }));
    };
    reader.onerror = () => setError("No se pudo leer la imagen.");
    reader.readAsDataURL(file);
  };

  const save = async event => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName, email: form.email, phone: form.phone,
        libraryName: form.libraryName, contactEmail: form.contactEmail,
        libraryPhone: form.libraryPhone, address: form.address, website: form.website,
        description: form.description, logoData: form.logoData,
      };
      const saved = await libraryService.updateAdminProfile(payload);
      setForm({ ...emptyProfile, ...saved });
      window.dispatchEvent(new Event("library-profile-updated"));
      setSuccess("Se guardaron los cambios del perfil y la biblioteca.");
    } catch (exception) {
      setError(exception.response?.data?.message || exception.response?.data || "No se pudieron guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  return <div className="admin-profile-page">
    <div className="admin-heading"><div><h1>Perfil y datos de la biblioteca</h1><p>Actualiza tus datos de administrador y la información pública de SmartLibrary.</p></div></div>
    {loading ? <p className="admin-loading">Cargando perfil...</p> : <form className="admin-profile-form" onSubmit={save}>
      <section className="admin-panel profile-section"><header><h2>Perfil del administrador</h2><span>Información de tu cuenta</span></header><div className="profile-fields"><label>Nombre completo<input name="fullName" value={form.fullName} onChange={change} required maxLength="255" /></label><label>Correo electrónico<input name="email" type="email" value={form.email} onChange={change} required maxLength="255" /></label><label>Teléfono<input name="phone" type="tel" value={form.phone} onChange={change} maxLength="40" placeholder="+51 ..." /></label><label>Nombre de usuario<input value={form.username || ""} disabled /></label></div></section>
      <section className="admin-panel profile-section"><header><h2>Perfil de la biblioteca</h2><span>Datos que verá la comunidad</span></header><div className="profile-org-grid"><div className="profile-logo-field"><div className="profile-logo-preview">{form.logoData ? <img src={form.logoData} alt="Logo de la biblioteca" /> : <img src={publicAsset("smartlibrary-mark.svg")} alt="Logo SmartLibrary" />}</div><label className="profile-file-button">Subir logo / foto<input type="file" accept="image/*" onChange={selectLogo} /></label><small>PNG, JPG o WebP. Máximo 5 MB.</small>{form.logoData && <button type="button" className="profile-remove-logo" onClick={() => setForm(current => ({ ...current, logoData: "" }))}>Quitar imagen</button>}</div><div className="profile-fields"><label>Nombre de la biblioteca<input name="libraryName" value={form.libraryName} onChange={change} required maxLength="200" /></label><label>Correo de contacto<input name="contactEmail" type="email" value={form.contactEmail} onChange={change} required maxLength="255" /></label><label>Teléfono de contacto<input name="libraryPhone" type="tel" value={form.libraryPhone} onChange={change} maxLength="40" placeholder="+51 ..." /></label><label>Sitio web<input name="website" type="url" value={form.website} onChange={change} maxLength="255" placeholder="https://..." /></label><label className="profile-wide">Dirección<input name="address" value={form.address} onChange={change} maxLength="500" /></label><label className="profile-wide">Descripción<textarea name="description" rows="3" value={form.description} onChange={change} maxLength="1000" /></label></div></div></section>
      {error && <p className="admin-error">{typeof error === "string" ? error : "Revisa los datos e inténtalo de nuevo."}</p>}{success && <p className="admin-profile-success">{success}</p>}
      <div className="admin-profile-actions"><span>Los cambios se reflejan en la información pública del sitio.</span><button className="admin-add-book" type="submit" disabled={saving}>{saving ? "Guardando..." : "Guardar cambios"}</button></div>
    </form>}
  </div>;
}
