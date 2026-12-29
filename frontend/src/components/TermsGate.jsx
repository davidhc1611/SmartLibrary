import publicAsset from "../utils/publicAsset";
import { useEffect, useRef, useState } from "react";

const TERMS_VERSION = "1.0";
const ACCEPTANCE_KEY = "smartlibrary:terms-acceptance";
const REJECTION_KEY = "smartlibrary:terms-rejection";

function readDecision() {
  try {
    const acceptance = JSON.parse(localStorage.getItem(ACCEPTANCE_KEY) || "null");
    if (acceptance?.version === TERMS_VERSION) return "accepted";
    if (localStorage.getItem(REJECTION_KEY) === TERMS_VERSION) return "rejected";
  } catch {
    return "review";
  }
  return "review";
}

export default function TermsGate({ children }) {
  const [decision, setDecision] = useState(readDecision);
  const [checked, setChecked] = useState(false);
  const [readToEnd, setReadToEnd] = useState(false);
  const termsBody = useRef(null);

  useEffect(() => {
    const element = termsBody.current;
    if (element && element.scrollHeight <= element.clientHeight + 1) setReadToEnd(true);
  }, [decision]);

  if (decision === "accepted") return children;

  const accept = () => {
    if (!checked || !readToEnd) return;
    localStorage.setItem(ACCEPTANCE_KEY, JSON.stringify({ version: TERMS_VERSION, acceptedAt: new Date().toISOString() }));
    localStorage.removeItem(REJECTION_KEY);
    setDecision("accepted");
  };

  const reject = () => {
    localStorage.setItem(REJECTION_KEY, TERMS_VERSION);
    setDecision("rejected");
  };

  const revisit = () => {
    localStorage.removeItem(REJECTION_KEY);
    setChecked(false);
    setReadToEnd(false);
    setDecision("review");
  };

  if (decision === "rejected") return <main className="terms-gate terms-gate-blocked"><section className="terms-card terms-blocked-card"><img src={publicAsset("smartlibrary-mark.svg")} alt="" /><h1>Acceso bloqueado</h1><p>Para usar SmartLibrary necesitas aceptar todos los términos y condiciones. Como los rechazaste, el sitio permanece bloqueado.</p><button type="button" className="terms-accept-button" onClick={revisit}>Volver a revisar los términos</button></section></main>;

  const onTermsScroll = event => {
    const element = event.currentTarget;
    if (element.scrollTop + element.clientHeight >= element.scrollHeight - 8) setReadToEnd(true);
  };

  return <main className="terms-gate">
    <section className="terms-card" role="dialog" aria-modal="true" aria-labelledby="terms-title">
      <header className="terms-header"><img src={publicAsset("smartlibrary-mark.svg")} alt="" /><div><p>SMARTLIBRARY · VERSIÓN {TERMS_VERSION}</p><h1 id="terms-title">Términos y condiciones</h1></div></header>
      <p className="terms-intro">Lee las condiciones para continuar. Debes aceptar todos los términos para acceder al sitio.</p>
      <div className="terms-body" ref={termsBody} onScroll={onTermsScroll}>
        <section><h2>1. Cuenta y acceso</h2><p>Debes proporcionar información correcta al crear tu cuenta y mantener protegidas tus credenciales. La cuenta es personal. SmartLibrary puede solicitar verificación por correo y ofrecer verificación en dos pasos.</p></section>
        <section><h2>2. Uso del catálogo y solicitudes</h2><p>El catálogo muestra la disponibilidad registrada. Enviar una solicitud no garantiza el préstamo: queda pendiente hasta que la biblioteca la apruebe. Puedes cancelar una solicitud mientras siga pendiente.</p></section>
        <section><h2>3. Préstamos y devoluciones</h2><p>Cuando se aprueba un préstamo, se establece un plazo de devolución de siete días. Debes devolver el ejemplar dentro de ese plazo y comunicarte con la biblioteca si hay un problema. El sistema marca los préstamos vencidos y registra los días de atraso al procesar la devolución.</p></section>
        <section><h2>4. Datos de la cuenta</h2><p>SmartLibrary utiliza los datos que ingresas —como nombre, usuario, correo, teléfono, foto y actividad de préstamos— para operar tu cuenta y administrar el servicio de biblioteca. Debes mantenerlos actualizados. El cambio de correo requiere confirmación con un código.</p></section>
        <section><h2>5. Notificaciones</h2><p>Los avisos por correo dependen de la configuración de la biblioteca y de tus preferencias. Agregar un teléfono no activa mensajes de WhatsApp; ese canal requiere una integración separada. El sistema no calcula multas monetarias actualmente.</p></section>
        <section><h2>6. Uso responsable</h2><p>No debes intentar acceder a cuentas ajenas, alterar el inventario o los registros de préstamos, ni interferir con el funcionamiento del sitio. La biblioteca puede limitar el acceso ante un uso indebido y atender consultas desde su canal de contacto publicado.</p></section>
        <section><h2>7. Aceptación y cambios</h2><p>Al seleccionar “Aceptar todo y acceder”, confirmas que leíste y aceptas estas condiciones. Si se publica una nueva versión, SmartLibrary volverá a pedir tu aceptación antes de mostrar el sitio.</p></section>
      </div>
      <div className="terms-actions">
        {!readToEnd && <p className="terms-scroll-hint">Desplázate hasta el final para continuar.</p>}
        <label className="terms-check"><input type="checkbox" checked={checked} onChange={event => setChecked(event.target.checked)} disabled={!readToEnd} /><span>Acepto todos los términos y condiciones.</span></label>
        <div><button className="terms-reject-button" type="button" onClick={reject}>Rechazar</button><button className="terms-accept-button" type="button" onClick={accept} disabled={!checked || !readToEnd}>Aceptar todo y acceder</button></div>
      </div>
    </section>
  </main>;
}
