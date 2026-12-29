import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";

import AuthLayout from "../layouts/AuthLayout";
import UserDashboardLayout from "../layouts/UserDashboardLayout";
import AdminDashboardLayout from "../layouts/AdminDashboardLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import TermsGate from "../components/TermsGate";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VerifyOtp from "../pages/auth/VerifyOtp";

import AdminDashboard from "../pages/admin/Dashboard";
import AdminUsers from "../pages/admin/Users";
import AdminBooks from "../pages/admin/Books";
import AdminLoans from "../pages/admin/Loans";
import AdminProfile from "../pages/admin/Profile";

import UserDashboard from "../pages/user/UserDashboard";
import Catalog from "../pages/user/Catalog";
import MyLoans from "../pages/user/MyLoans";
import UserFavorites from "../pages/user/Favorites";
import UserPass from "../pages/user/Pass";
import UserProfile from "../pages/user/Profile";

import NotFound from "../pages/NotFound";
import HomePage from "../pages/HomePage";
import PublicCatalogPage from "../pages/PublicCatalogPage";

function RedirectToLandingSection({ section }) {
  useEffect(() => { window.location.replace(`${import.meta.env.BASE_URL}#${section}`); }, [section]);
  return <p className="section-redirect">Abriendo sección…</p>;
}

export default function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}>
      <TermsGate>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<PublicCatalogPage />} />
        <Route path="/catalogo" element={<PublicCatalogPage />} />
        <Route path="/como-funciona" element={<RedirectToLandingSection section="como-funciona" />} />
        <Route path="/prestamos" element={<RedirectToLandingSection section="prestamos" />} />
        <Route path="/contacto" element={<RedirectToLandingSection section="contacto" />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/verify" element={<VerifyOtp />} />
        </Route>

        <Route path="/admin" element={
          <ProtectedRoute role="ADMIN"><AdminDashboardLayout /></ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="books" element={<AdminBooks />} />
          <Route path="loans" element={<AdminLoans />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        <Route path="/user" element={
          <ProtectedRoute role="USER"><UserDashboardLayout /></ProtectedRoute>
        }>
          <Route index element={<UserDashboard />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="loans" element={<MyLoans />} />
          <Route path="favorites" element={<UserFavorites />} />
          <Route path="pass" element={<UserPass />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      </TermsGate>
    </BrowserRouter>
  );
}
