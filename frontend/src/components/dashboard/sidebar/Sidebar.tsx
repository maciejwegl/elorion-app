import { NavLink } from "react-router-dom";
import logoSidebar from "../../../assets/img/elorion_logo_graph.svg";
import "./sidebar.css";

type SidebarProps = {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  canToggle: boolean;
};

export function Sidebar({
  sidebarOpen,
  onToggleSidebar,
  canToggle,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${sidebarOpen ? "sidebar--opened" : ""}`}>
      <nav className="navbar">
        <div className="btn-wrapper">
          {canToggle && (
            <button
              className="btn-toggler"
              id="sidebar-toggler"
              type="button"
              onClick={onToggleSidebar}
              aria-label="Toggle sidebar"
              aria-expanded={sidebarOpen}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
                <path d="M224.3 273l-136 136c-9.4 9.4-24.6 9.4-33.9 0l-22.6-22.6c-9.4-9.4-9.4-24.6 0-33.9l96.4-96.4-96.4-96.4c-9.4-9.4-9.4-24.6 0-33.9L54.3 103c9.4-9.4 24.6-9.4 33.9 0l136 136c9.5 9.4 9.5 24.6 .1 34zm192-34l-136-136c-9.4-9.4-24.6-9.4-33.9 0l-22.6 22.6c-9.4 9.4-9.4 24.6 0 33.9l96.4 96.4-96.4 96.4c-9.4 9.4-9.4 24.6 0 33.9l22.6 22.6c9.4 9.4 24.6 9.4 33.9 0l136-136c9.4-9.2 9.4-24.4 0-33.8z" />
              </svg>
            </button>
          )}
        </div>

        <div className="nav-logo">
          <a href="#home">
            <img src={logoSidebar} alt="Bank logo" />
          </a>
        </div>

        <ul className="nav-menu" id="nav-menu">
          <li>
            <NavLink
              to="/app/home"
              className="nav-link"
              aria-label="Dashboard-home"
            >
              <div className="sidebar-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon lucide lucide-layout-grid-icon lucide-layout-grid"
                >
                  <rect width="7" height="7" x="3" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="14" rx="1" />
                  <rect width="7" height="7" x="3" y="14" rx="1" />
                </svg>
              </div>

              <span className="menu-text">Home</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/app/transactions"
              className="nav-link"
              aria-label="Transactions"
            >
              <div className="sidebar-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon lucide lucide-rotate-ccw-clock-icon lucide-rotate-ccw-clock"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M12 7v5l4 2" />
                </svg>
              </div>

              <span className="menu-text">Transactions</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/app/payments"
              className="nav-link"
              aria-label="Payments"
            >
              <div className="sidebar-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon lucide lucide-calendar-clock-icon lucide-calendar-clock"
                >
                  <path d="M16 14v2.2l1.6 1" />
                  <path d="M16 2v3" />
                  <path d="M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 0 0 2 2h2.338" />
                  <path d="M3 9h5.859" />
                  <path d="M8 2v3" />
                  <circle cx="16" cy="16" r="6" />
                </svg>
              </div>

              <span className="menu-text">Payments</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/app/products"
              className="nav-link"
              aria-label="Products"
            >
              <div className="sidebar-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon lucide lucide-wallet-cards-icon lucide-wallet-cards"
                >
                  <path d="M3 11h3.75a2 2 0 0 1 1.6.8l.45.6a4 4 0 0 0 6.4 0l.45-.6a2 2 0 0 1 1.6-.8H21" />
                  <path d="M3 7h18" />
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                </svg>
              </div>

              <span className="menu-text">Products</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/app/transfer"
              className="nav-link"
              aria-label="Analytics"
            >
              <div className="sidebar-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon lucide lucide-chart-column-icon lucide-chart-column"
                >
                  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
                  <path d="M18 17V9" />
                  <path d="M13 17V5" />
                  <path d="M8 17v-3" />
                </svg>
              </div>

              <span className="menu-text">Transfer</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
