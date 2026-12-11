import type { ChangeEvent } from "react";
import { formatCurrency } from "../../../../../utils/formatCurrency";

type AmountFieldProps = {
  value: string;
  currency: string;
  locale: string;
  availableFunds: number;
  error?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  onQuickAmount: (amount: number) => void;
};

export function AmountField({
  value,
  currency,
  locale,
  availableFunds,
  error,
  onChange,
  onBlur,
  onQuickAmount,
}: AmountFieldProps) {
  const quickAmounts = [100, 200, 500];

  const formattedFunds = formatCurrency(availableFunds, locale, currency);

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
              inputMode="decimal"
              className="amount-input-centered"
              placeholder={`0,00 ${currency}`}
              autoComplete="off"
              name="transfer-amount"
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={Boolean(error)}
            />
          </div>

          <div className="adds-wrapper">
            <div className="quick-amounts-inside">
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className="btn-quick-amount"
                  onClick={() => onQuickAmount(amount)}
                >
                  {formatCurrency(amount, locale, currency)}
                </button>
              ))}
            </div>

            <div className="available-funds-inside">
              Available funds:
              <strong> {formattedFunds}</strong>
            </div>
          </div>
        </div>
        {error && (
          <p id="transfer-amount-error" className="error-text">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
