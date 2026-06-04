import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Publicas
import LoginPage from "./pages/LoginPage";

// Admin
import AdminDashboard    from "./pages/admin/AdminDashboard";
import AdminProductosCRUD from "./pages/admin/AdminProductosCRUD";
import AdminLotesCRUD    from "./pages/admin/AdminLotesCRUD";
import AdminAlertas      from "./pages/admin/AdminAlertas";
import AdminInventario   from "./pages/admin/AdminInventario";
import AdminUsuariosCRUD from "./pages/admin/AdminUsuariosCRUD";
import AdminReglasCRUD   from "./pages/admin/AdminReglasCRUD";

// Cliente
import CatalogoPage  from "./pages/client/CatalogoPage";
import HistorialPage from "./pages/client/HistorialPage";

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.rol === "Admin" ? "/admin/dashboard" : "/catalogo"} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomeRedirect />} />

      {/* Admin */}
      <Route path="/admin/dashboard"  element={<ProtectedRoute requiredRole="Admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/productos"  element={<ProtectedRoute requiredRole="Admin"><AdminProductosCRUD /></ProtectedRoute>} />
      <Route path="/admin/lotes"      element={<ProtectedRoute requiredRole="Admin"><AdminLotesCRUD /></ProtectedRoute>} />
      <Route path="/admin/alertas"    element={<ProtectedRoute requiredRole="Admin"><AdminAlertas /></ProtectedRoute>} />
      <Route path="/admin/inventario" element={<ProtectedRoute requiredRole="Admin"><AdminInventario /></ProtectedRoute>} />
      <Route path="/admin/usuarios"   element={<ProtectedRoute requiredRole="Admin"><AdminUsuariosCRUD /></ProtectedRoute>} />
      <Route path="/admin/reglas"     element={<ProtectedRoute requiredRole="Admin"><AdminReglasCRUD /></ProtectedRoute>} />

      {/* Cliente */}
      <Route path="/catalogo"  element={<ProtectedRoute requiredRole="Usuario"><CatalogoPage /></ProtectedRoute>} />
      <Route path="/historial" element={<ProtectedRoute requiredRole="Usuario"><HistorialPage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </AuthProvider>
  );
}
