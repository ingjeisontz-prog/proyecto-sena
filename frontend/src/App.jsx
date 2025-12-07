import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import Users from "./pages/Users";
import Clients from "./pages/Clients";
import SalesAdvisors from "./pages/SalesAdvisors";
import ServiceStaff from "./pages/ServiceStaff";
import Advisories from "./pages/Advisories";
import Services from "./pages/Services";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Rutas protegidas */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="categorias" element={<Categories />} />
            <Route path="productos" element={<Products />} />
            <Route path="asesorias" element={<Advisories />} />
            <Route path="servicios" element={<Services />} />
            <Route path="clientes" element={<Clients />} />
            <Route path="asesores" element={<SalesAdvisors />} />
            <Route path="personal-servicio" element={<ServiceStaff />} />
            <Route path="usuarios" element={<Users />} />
          </Route>

          {/* Redirección raíz */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
