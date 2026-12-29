import { useState } from "react";
import { Link } from "react-router-dom";
import PublicNav from "../components/PublicNav";
import { useAuth } from "../hooks/useAuth";

const pages = {
  how: { key: "como-funciona", eyebrow: "GUÍA DE USO", title: "Cómo funciona SmartLibrary", intro: "Encuentra un libro, solicita un ejemplar y sigue el proceso desde tu cuenta.", sections: [
    ["01", "Explora el catálogo", "Busca por título, autor, categoría o ISBN. En cada ficha puedes revisar cuántos ejemplares están disponibles."],
    ["02", "Crea y verifica tu cuenta", "Regístrate con tu correo y confirma el código OTP que te enviamos. Luego inicia sesión para solicitar libros."],
    ["03", "Envía tu solicitud", "Abre la ficha del libro y solicita un ejemplar disponible. La solicitud queda pendiente hasta que la biblioteca la revise."],
    ["04", "Recoge y devuelve", "Cuando se apruebe, recoge el libro en biblioteca. Consulta la fecha límite y el estado en Mis préstamos."],
  ] },
  loans: { key: "prestamos", eyebrow: "REGLAS DE PRÉSTAMO", title: "Préstamos claros y fáciles de seguir", intro: "Estas son las condiciones que aplica actualmente el sistema.", sections: [
    ["01", "Disponibilidad", "Solo puedes solicitar un libro cuando haya al menos un ejemplar disponible. No se permite tener más de una solicitud activa del mismo libro."],
    ["02", "Solicitudes", "Una solicitud nueva queda en estado Pendiente hasta que el personal de biblioteca la apruebe o rechace. Puedes cancelar una solicitud mientras siga pendiente."],
    ["03", "Plazo de devolución", "Al aprobar el préstamo, el sistema establece una fecha límite de 7 días desde la aprobación."],
    ["04", "Devoluciones y vencimientos", "El personal registra la devolución. Si vence la fecha límite, el préstamo pasa a Vencido y los días de atraso se calculan al registrar la devolución."],
  ] },
};

export default function PublicInfoPage({ page }) {
  const { user } = useAuth();
  const content = pages[page];
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const submitContact = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent(`Consulta SmartLibrary de ${form.name}`);
    const body = encodeURIComponent(`Nombre: ${form.name}\nCorreo: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:biblioteca@smartlibrary.local?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return <div className="public-home public-inner-page">
    <PublicNav active={page === "contact" ? "contacto" : content?.key} />
    {page === "contact" ? <main className="public-info-main contact-main"><section className="public-page-heading"><span>ESTAMOS PARA AYUDARTE</span><h1>Contacta con la biblioteca</h1><p>Cuéntanos qué necesitas y prepara un mensaje para el equipo de SmartLibrary.</p></section><div className="contact-card"><div><h2>Escríbenos</h2><p>Completa el formulario y se abrirá tu aplicación de correo con el mensaje preparado.</p><div className="contact-email">biblioteca@smartlibrary.local</div><p className="contact-hint">El correo de destino se puede cambiar por el correo oficial de tu biblioteca.</p></div><form onSubmit={submitContact}><label>Nombre<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Correo electrónico<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label><label>Mensaje<textarea required rows="5" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label><button className="home-request-button">Preparar mensaje</button>{sent && <p className="contact-hint">Si no se abrió tu aplicación de correo, escribe directamente a biblioteca@smartlibrary.local.</p>}</form></div></main> : <main className="public-info-main"><section className="public-page-heading"><span>{content.eyebrow}</span><h1>{content.title}</h1><p>{content.intro}</p></section><div className="info-steps">{content.sections.map(([number, title, body]) => <article key={number}><strong>{number}</strong><div><h2>{title}</h2><p>{body}</p></div></article>)}</div>{page === "loans" && <section className="loan-limit-note"><h2>¿Cuántos libros puedo pedir?</h2><p>El sistema no tiene configurado un máximo general de préstamos. La disponibilidad de ejemplares y la regla de no duplicar una solicitud activa para el mismo libro sí se validan al solicitar.</p></section>}<div className="info-page-cta"><p>{page === "loans" ? "¿Ya tienes una cuenta? Revisa el estado de tus solicitudes y fechas de devolución." : "¿Listo para empezar?"}</p><Link className="home-request-button" to={page === "loans" ? (user ? (user.role === "ADMIN" ? "/admin/loans" : "/user/loans") : "/login") : "/catalogo"}>{page === "loans" ? (user ? "Ver mis préstamos" : "Iniciar sesión") : "Explorar catálogo"}</Link></div></main>}
    <footer className="home-footer"><span>SmartLibrary © {new Date().getFullYear()}</span><Link to="/">Inicio</Link><Link to="/catalogo">Catálogo</Link><Link to="/contacto">Contacto</Link></footer>
  </div>;
}
