import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <main className="auth-layout hero-img">
      <div className="auth-layout__content">
        <Outlet />
      </div>
    </main>
  );
}
