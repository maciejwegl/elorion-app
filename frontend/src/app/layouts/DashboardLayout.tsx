import { Sidebar } from "../../components/dashboard/sidebar/Sidebar";
import { AppShell } from "../../components/dashboard/app-shell/AppShell";
import { useEffect, useState } from "react";
import { getScreenState } from "../../utils/getScreenLayout";

export function DashboardLayout() {
  const [sidebar, setSidebar] = useState(getScreenState);

  useEffect(() => {
    function handleResize() {
      const screen = getScreenState();
      setSidebar((current) => {
        if (screen.screenLayout !== current.screenLayout) {
          return screen;
        }

        if (!screen.canToggle) {
          return { ...screen, open: false };
        }

        return { ...current, canToggle: screen.canToggle };
      });
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function onToggleSidebar() {
    if (sidebar.canToggle) {
      setSidebar((current) => ({ ...current, open: !current.open }));
    }
  }

  return (
    <div id="app-view" className="app-view">
      <Sidebar
        sidebarOpen={sidebar.open}
        onToggleSidebar={onToggleSidebar}
        canToggle={sidebar.canToggle}
      />
      <AppShell sidebarOpen={sidebar.open} />
    </div>
  );
}
