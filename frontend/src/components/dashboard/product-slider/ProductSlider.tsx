import "./product-slider.css";

export function ProductSlider() {
  return (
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
        <div className="product-slide accounts-slide" data-product="accounts">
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
  );
}
