import { Sidebar } from "../../components/dashboard/sidebar/Sidebar";
import { AppShell } from "../../components/dashboard/app-shell/AppShell";
import { useEffect, useState } from "react";

type Layout = "mobile" | "tablet" | "desktop";

type SidebarState = {
  layout: Layout;
  open: boolean;
  canToggle: boolean;
};

function getScreenState(): SidebarState {
  const { innerWidth: width, innerHeight: height } = window;

  const layout: Layout =
    width < 660 || height < 500
      ? "mobile"
      : width < 1200
        ? "tablet"
        : "desktop";

  return {
    layout,
    open: layout === "desktop",
    canToggle: width >= 790 && height >= 500,
  };
}

export function DashboardLayout() {
  const [sidebar, setSidebar] = useState(getScreenState);

  useEffect(() => {
    function handleResize() {
      const screen = getScreenState();
      setSidebar((current) => {
        if (screen.layout !== current.layout) {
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
