import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../../hooks/useAuth";
import dashboardService from "../../services/dashboardService";

export default function UserPass() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    dashboardService.myProfile().then(data => live && setProfile(data)).catch(() => live && setError("No se pudo cargar tu pase digital."));
    return () => { live = false; };
  }, []);
  const code = profile?.id ? `LIB-${new Date().getFullYear()}-${String(profile.id).padStart(4, "0")}` : "";
  return <div className="user-extra-page"><div className="user-page-heading"><div><h1>Mi Pase Digital</h1><p>Presenta este código en biblioteca para identificar tu cuenta.</p></div></div>{error && <p className="admin-error">{error}</p>}{profile && <section className="admin-panel user-full-pass"><div className="user-pass-qr"><QRCodeSVG value={JSON.stringify({ code, userId: profile.id })} size={220} level="H" title="Pase digital de SmartLibrary" /></div><h2>{profile.fullName}</h2><p>{profile.email}</p><strong>{code}</strong><small>Cuenta: {user?.username}</small></section>}</div>;
}
