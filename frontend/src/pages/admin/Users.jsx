import publicAsset from "../../utils/publicAsset";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import userService from "../../services/userService";
import libraryService from "../../services/libraryService";
import { useFetch } from "../../hooks/useFetch";

const fetchUsers = () => userService.getUsers();

export default function Users() {
  const [searchParams] = useSearchParams();
  const { data: users, loading, error } = useFetch(fetchUsers, "No se pudieron cargar los usuarios");
  const [libraryLogo, setLibraryLogo] = useState("");
  const searchTerm = (searchParams.get("q") || "").toLocaleLowerCase("es");
  const visibleUsers = users.filter(person => [person.fullName, person.username, person.email, person.role].some(value => String(value || "").toLocaleLowerCase("es").includes(searchTerm)));

  useEffect(() => {
    let live = true;
    libraryService.getPublicProfile().then(profile => live && setLibraryLogo(profile.logoData || "")).catch(() => {});
    return () => { live = false; };
  }, []);

  return <div>
    <h1>Usuarios registrados</h1>
    {searchTerm && <p className="muted">Resultados para “{searchParams.get("q")}”: {visibleUsers.length}</p>}
    {loading && <p>Cargando usuarios...</p>}
    {error && <p className="form-error">{error}</p>}
    {!loading && !error && <table className="data-table">
      <thead><tr><th>Nombre</th><th>Usuario</th><th>Email</th><th>Rol</th></tr></thead>
      <tbody>
        {visibleUsers.length === 0 && <tr><td colSpan={4}>{searchTerm ? "No hay usuarios que coincidan con la búsqueda." : "No hay usuarios registrados."}</td></tr>}
        {visibleUsers.map(person => {
          const isAdmin = person.role === "ADMIN";
          const avatarText = (person.fullName || person.username || "U").trim().slice(0, 1).toUpperCase();
          return <tr key={person.id}>
            <td><span className="admin-user-table-person"><span className="admin-user-table-avatar">{isAdmin && libraryLogo ? <img src={libraryLogo} alt="Logo de SmartLibrary" /> : isAdmin ? <img src={publicAsset("smartlibrary-mark.svg")} alt="Logo de SmartLibrary" /> : avatarText}</span><span>{person.fullName}</span></span></td>
            <td>{person.username}</td><td>{person.email}</td><td>{person.role}</td>
          </tr>;
        })}
      </tbody>
    </table>}
  </div>;
}
