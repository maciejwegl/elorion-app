import { AppHeader } from "../app-header/AppHeader";
import { Outlet } from "react-router-dom";
import "./app-shell.css";

type AppShellProps = {
  sidebarOpen: boolean;
};

export function AppShell({ sidebarOpen }: AppShellProps) {
  return (
    <div className={`app-shell ${sidebarOpen ? "sidebar--opened" : ""}`}>
      {/* Background layer */}
      <div className="background">
        <div className="color-layer"></div>
      </div>

      {/* Dasboard header */}
      <AppHeader />

      {/* Main dashboard content */}
      <main className="dashboard">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
