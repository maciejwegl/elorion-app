import { Link } from "react-router-dom";
import "./actions-card.css";

export function ActionsCard() {
  return (
    <div className="card card-glass quick-actions">
      <ul id="quick-actions" className="actions">
        <li className="action" id="action-transfer">
          <Link className="btn-action" to="/app/transfer">
            <span className="action-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 4v16l-6 -5.5" />
                <path d="M14 20v-16l6 5.5" />
              </svg>
            </span>

            <span className="action-label">transfer</span>
          </Link>
        </li>
        <li className="action" id="action-history">
          <Link className="btn-action" to="/app/transactions">
            <span className="action-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 8l0 4l2 2" />
                <path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
              </svg>
            </span>

            <span className="action-label">history</span>
          </Link>
        </li>

        <li className="action" id="action-loan">
          <Link className="btn-action" to="/app/loan">
            <span className="action-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000000"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 21l18 0" />
                <path d="M3 10l18 0" />
                <path d="M5 6l7 -3l7 3" />
                <path d="M4 10l0 11" />
                <path d="M20 10l0 11" />
                <path d="M8 14l0 3" />
                <path d="M12 14l0 3" />
                <path d="M16 14l0 3" />
              </svg>
            </span>

            <span className="action-label">loan</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
