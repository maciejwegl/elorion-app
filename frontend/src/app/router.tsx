import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { LoginView } from "../views/auth/login-view/LoginView";
import { RegisterView } from "../views/auth/register-view/RegisterView";
import { HomeView } from "../views/dashboard/HomeView";
import { AuthLayout } from "./layouts/AuthLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { TransactionsView } from "../views/dashboard/transaction/TransactionsView";
import { TransferView } from "../views/dashboard/operations/transfer/TransferView";
import { TransferForm } from "../views/dashboard/operations/transfer/steps/TransferForm";
import { TransferConfirmation } from "../views/dashboard/operations/transfer/steps/TransferConfirmation";
import { TransferResult } from "../views/dashboard/operations/transfer/steps/TransferResult";
import { LoanView } from "../views/dashboard/operations/loan/LoanView";
import { LoanOffer } from "../views/dashboard/operations/loan/steps/LoanOffer";
import { LoanForm } from "../views/dashboard/operations/loan/steps/LoanForm";
import { LoanConfirmation } from "../views/dashboard/operations/loan/steps/LoanConfirmation";
import { LoanResult } from "../views/dashboard/operations/loan/steps/LoanResult";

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
          { path: "transactions", element: <TransactionsView /> },
          {
            path: "transfer",
            element: <TransferView />,
            children: [
              { index: true, element: <Navigate to="form" replace /> },
              { path: "form", element: <TransferForm /> },
              { path: "confirmation", element: <TransferConfirmation /> },
              { path: "result", element: <TransferResult /> },
            ],
          },
          {
            path: "loan",
            element: <LoanView />,
            children: [
              { index: true, element: <Navigate to="offer" replace /> },
              { path: "offer", element: <LoanOffer /> },
              { path: "form", element: <LoanForm /> },
              { path: "confirmation", element: <LoanConfirmation /> },
              { path: "result", element: <LoanResult /> },
            ],
          },
        ],
      },
    ],
  },
]);
