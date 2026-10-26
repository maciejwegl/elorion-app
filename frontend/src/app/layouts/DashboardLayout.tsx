import { Outlet } from "react-router-dom";
import { Sidebar } from "../../components/dashboard/sidebar/Sidebar";
import "./dashboard-layout.css";
import { AppHeader } from "../../components/dashboard/app-header/AppHeader";

export function DashboardLayout() {
  return (
    <div id="app-view" className="app-view">
      {/* Sidebar */}
      <Sidebar />

      <div className="app-shell">
        <div className="background">
          <div className="color-layer"></div>
        </div>
        {/* Dasboard header */}
        <AppHeader />

        <main className="dashboard">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
