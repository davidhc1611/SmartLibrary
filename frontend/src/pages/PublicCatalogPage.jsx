import { Link } from "react-router-dom";
import Catalog from "./user/Catalog";
import PublicNav from "../components/PublicNav";

export default function PublicCatalogPage() {
  return <div className="public-home public-inner-page">
    <PublicNav active="catalogo" />
    <main className="public-catalog-content"><div className="public-page-heading"><span>SMARTLIBRARY / CATÁLOGO</span><h1>Encuentra tu próximo libro</h1><p>Busca por título, autor, categoría o ISBN y revisa la disponibilidad actual.</p></div><Catalog /></main>
    <footer className="home-footer"><span>SmartLibrary © {new Date().getFullYear()}</span><Link to="/">Inicio</Link><Link to="/contacto">Contacto</Link></footer>
  </div>;
}
