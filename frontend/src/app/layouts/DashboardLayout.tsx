import { Outlet } from "react-router-dom";
import { Sidebar } from "../../components/dashboard/sidebar/Sidebar";
import logo from "../../assets/img/elorion_logo_name_nobg.svg";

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
        <header className="app-header">
          <div className="logo">
            <img src={logo} />
          </div>

          {/* Logout timer */}
          <div className="session-controls invisible">
            <p className="logout-timer"></p>
          </div>

          <div className="user-actions">
            <div
              className="dropdown settings-dropdown"
              data-dropdown-type="menu"
            >
              <button
                className="dropdown-trigger btn-settings"
                id="btn-settings"
                type="button"
                data-value="settings"
                aria-expanded="false"
                aria-label="Button user settings"
              >
                <span className="btn-icon">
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
                    className="icon lucide lucide-user-round-cog-icon lucide-user-round-cog"
                  >
                    <path d="m14.305 19.53.923-.382" />
                    <path d="m15.228 16.852-.923-.383" />
                    <path d="m16.852 15.228-.383-.923" />
                    <path d="m16.852 20.772-.383.924" />
                    <path d="m19.148 15.228.383-.923" />
                    <path d="m19.53 21.696-.382-.924" />
                    <path d="M2 21a8 8 0 0 1 10.434-7.62" />
                    <path d="m20.772 16.852.924-.383" />
                    <path d="m20.772 19.148.924.383" />
                    <circle cx="10" cy="8" r="5" />
                    <circle cx="18" cy="18" r="3" />
                  </svg>
                </span>
                <div className="user" id="user">
                  <span className="dropdown-label user-name" id="user-name">
                    Name
                  </span>
                  <span className="dropdown-icon">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#607d8b"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6l6 -6" />
                    </svg>
                  </span>
                </div>
              </button>

              <ul className="dropdown-menu">
                <li>
                  <button
                    className="dropdown-option"
                    type="button"
                    data-value="settings"
                  >
                    Settings
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12.003 21c-.732 .001 -1.465 -.438 -1.678 -1.317a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c.886 .215 1.325 .957 1.318 1.694" />
                      <path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
                      <path d="M19.001 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                      <path d="M19.001 15.5v1.5" />
                      <path d="M19.001 21v1.5" />
                      <path d="M22.032 17.25l-1.299 .75" />
                      <path d="M17.27 20l-1.3 .75" />
                      <path d="M15.97 17.25l1.3 .75" />
                      <path d="M20.733 20l1.3 .75" />
                    </svg>
                  </button>
                </li>

                <li>
                  <button
                    className="dropdown-option"
                    type="button"
                    data-value="oldest"
                  >
                    Personal data
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#607d8b"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
                      <path d="M6 21v-2a4 4 0 0 1 4 -4h3.5" />
                      <path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" />
                    </svg>
                  </button>
                </li>
              </ul>
            </div>
            <button className="btn-icon-dark" id="btn-logout">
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
                className="icon lucide lucide-power-icon lucide-power"
              >
                <path d="M12 2v10" />
                <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
              </svg>
            </button>
          </div>
        </header>

        <main className="dashboard">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
