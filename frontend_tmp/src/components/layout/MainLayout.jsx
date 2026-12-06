import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "./MainLayout.css";

function MainLayout() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { pathname } = useLocation();

  // Al cambiar de página, se cierra el menú en móvil
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  return (
    <div className="app-shell">
      <Sidebar abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} />
      <div className="app-main">
        <Navbar onAbrirMenu={() => setMenuAbierto(true)} />
        <main className="app-content animate-fade-in" key={pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;