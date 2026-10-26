import { Link } from "react-router-dom";
import "./recent-card.css";

export function RecentCard() {
  return (
    <div className="card card-glass recent-transactions">
      <div className="card-header">
        <h4 className="card-heading">Recent transactions</h4>
        <Link
          className="btn-card"
          id="view-transactions"
          to="/app/transactions"
        >
          view all
        </Link>
      </div>
      <div className="operations-list" id="recent-list"></div>
    </div>
  );
}
