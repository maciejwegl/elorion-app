import { Link } from "react-router-dom";

export function HomeView() {
  return (
    <section className="" id="dashboard-home">
      <div className="main-card account-overview">
        <div className="account">
          <span className="balance-text">Total balance</span>
          <span className="balance" id="balance">
            8455,40 PLN
          </span>
        </div>

        <div className="account-details">
          <div className="type">
            <h3 className="account-name" id="primary-account-name">
              EuroBest Account
            </h3>
            <span className="account-type">primary account</span>
          </div>
          <div className="number">
            <span className="account-number" id="primary-account-number"></span>
            <button
              type="button"
              className="copy-number"
              id="copy-primary-number"
              data-account-id="primary-account"
              aria-label="Copy account number"
            >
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
                className="copy-icon lucide lucide-sticky-notes-icon lucide-sticky-notes"
                aria-hidden="true"
              >
                <path d="M10 8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 16 14v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" />
                <path d="M10 8v5a1 1 0 0 0 1 1h5" />
                <path d="M8 4a2 2 0 0 1 2-2h6a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 22 8v6a2 2 0 0 1-2 2" />
                <path d="M16 2v5a1 1 0 0 0 1 1h5" />
              </svg>
            </button>
          </div>

          <div className="middle"></div>
          <div className="owner">
            <span className="owner-label">Account owner:</span>
            <span className="owner-name" id="owner-name">
              MATTHIEW DONOWAN
            </span>
          </div>
        </div>
      </div>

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

      <div className="card card-glass upcoming-payments">
        <div className="card-header">
          <h4 className="card-heading">Upcoming payments</h4>
          <Link className="btn-card" id="view-payments" to="/app/payments">
            view all
          </Link>
        </div>
        <div className="operations-list" id="upcoming-payments-list"></div>
      </div>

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

      <div className="card-products card-glass products" id="products">
        <div className="card-header hidden">
          <h4 className="card-heading">Your products</h4>
          <Link className="btn-card" id="view-products" to="/app/products">
            view all
          </Link>
        </div>
        <div className="products-overview">
          <nav className="products-tabs">
            <button className="product-tab" data-product="accounts">
              Accounts
            </button>
            <button className="product-tab" data-product="cards">
              Cards
            </button>
            <button className="product-tab" data-product="loans">
              Loans
            </button>
          </nav>

          <div className="products-slider">
            <div
              className="product-slide accounts-slide"
              data-product="accounts"
            >
              <ul className="product-list"></ul>
            </div>

            <div className="product-slide cards" data-product="cards">
              <ul className="product-list"></ul>
              <div className="user-actions">
                <button className="btn-outline" id="order-card">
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
                    className="lucide lucide-circle-plus-icon lucide-circle-plus"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12h8" />
                    <path d="M12 8v8" />
                  </svg>
                  <span className="btn-text">Add new card</span>
                </button>
              </div>
            </div>

            <div className="product-slide loans" data-product="loans">
              <ul className="product-list"></ul>
              <div className="user-actions">
                <button className="btn-outline" id="get-loan">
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
                    className="lucide lucide-circle-plus-icon lucide-circle-plus"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12h8" />
                    <path d="M12 8v8" />
                  </svg>
                  <span className="btn-text">Get loan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
