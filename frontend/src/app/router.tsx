import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { LoginView } from "../views/auth/LoginView";
import { RegisterView } from "../views/auth/RegisterView";
import { HomeView } from "../views/dashboard/HomeView";
import { AuthLayout } from "./layouts/AuthLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: (
      <main>
        <h1>No available view</h1>
      </main>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/login" replace />,
      },
      {
        element: <AuthLayout />,
        children: [
          { path: "login", element: <LoginView /> },
          { path: "register", element: <RegisterView /> },
        ],
      },
      {
        path: "app",
        element: <DashboardLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="home" />,
          },
          { path: "home", element: <HomeView /> },
        ],
      },
    ],
  },
]);
