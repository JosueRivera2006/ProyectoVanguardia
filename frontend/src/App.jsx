import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import RutaProtegida from "./components/RutaProtegida";
import RutaAdmin, { AdminRoot } from "./components/admin/RutaAdmin";
import AdminLayout from "./components/admin/AdminLayout";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Dashboard from "./pages/Dashboard";
import Materias from "./pages/Materias";
import Tareas from "./pages/Tareas";
import Calendario from "./pages/Calendario";
import Pomodoro from "./pages/Pomodoro";
import Gamificacion from "./pages/Gamificacion";
import Ranking from "./pages/Ranking";
import Estadisticas from "./pages/Estadisticas";
import Perfil from "./pages/Perfil";
import NoEncontrada from "./pages/NoEncontrada";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminResumen from "./pages/admin/AdminResumen";
import AdminEstudiantes from "./pages/admin/AdminEstudiantes";
import AdminAdministradores from "./pages/admin/AdminAdministradores";
import AdminDesafios from "./pages/admin/AdminDesafios";
import AdminInsignias from "./pages/admin/AdminInsignias";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/admin" element={<AdminRoot />}>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<RutaAdmin />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="resumen" replace />} />
            <Route path="resumen" element={<AdminResumen />} />
            <Route path="estudiantes" element={<AdminEstudiantes />} />
            <Route path="administradores" element={<AdminAdministradores />} />
            <Route path="desafios" element={<AdminDesafios />} />
            <Route path="insignias" element={<AdminInsignias />} />
          </Route>
        </Route>
      </Route>
      <Route element={<RutaProtegida />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/materias" element={<Materias />} />
          <Route path="/tareas" element={<Tareas />} />
          <Route path="/calendario" element={<Calendario />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/gamificacion" element={<Gamificacion />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/estadisticas" element={<Estadisticas />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;