export function AmountField() {
  return (
    <div className="form-group">
      <div className="input-field">
        <label className="label" htmlFor="transfer-amount">
          Amount
        </label>

        <div className="amount-card-box">
          <div className="amount-input-container">
            <input
              id="transfer-amount"
              type="text"
              className="amount-input-centered"
              placeholder="0,00 PLN"
              autoComplete="off"
              name="transfer-amount"
            />
          </div>

          <div className="adds-wrapper">
            <div className="quick-amounts-inside">
              <button type="button" className="btn-quick-amount">
                100 PLN
              </button>
              <button type="button" className="btn-quick-amount">
                200 PLN
              </button>
              <button type="button" className="btn-quick-amount">
                500 PLN
              </button>
            </div>

            <div className="available-funds-inside">
              Available funds:
              <strong>12 480,55 PLN</strong>
            </div>
          </div>
        </div>
        <span className="error-msg" role="alert"></span>
      </div>
    </div>
  );
}
