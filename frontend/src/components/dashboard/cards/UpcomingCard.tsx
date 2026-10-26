import { Link } from "react-router-dom";
import "./upcoming-card.css";

export function UpcomingCard() {
  return (
    <div className="card card-glass upcoming-payments">
      <div className="card-header">
        <h4 className="card-heading">Upcoming payments</h4>
        <Link className="btn-card" id="view-payments" to="/app/payments">
          view all
        </Link>
      </div>
      <div className="operations-list" id="upcoming-payments-list"></div>
    </div>
  );
}
