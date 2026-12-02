import { formatCurrency } from "../../../../utils/formatCurrency";
import { getTransactionCategory } from "../../../../utils/transactionCategories";
import type { CSSProperties } from "react";
import type { Payment } from "../../../../types/payment-types";
import { getLogo } from "../../../../utils/getLogo";
import { merchantLogos } from "../../../../services/data";

type UpcomingPaymentRowProps = {
  payment: Payment;
  locale: string;
  currency: string;
};

export function UpcomingPaymentRow({
  payment,
  locale,
  currency,
}: UpcomingPaymentRowProps) {
  const category = getTransactionCategory(payment.category?.id ?? "other");
  const logo = getLogo(payment.recipient.name, merchantLogos);
  return (
    <div className="operation-row">
      <div className="operation-info">
        <div className="operation-info-logo">
          <div
            className="operation-logo"
            dangerouslySetInnerHTML={{ __html: logo }}
          />
          <div className="operation-info-wrapper">
            <span className="operation-counterparty">
              {payment.recipient.name}
            </span>

            <span className="operation-title">{payment.title}</span>
          </div>
        </div>
      </div>

      <div className="operation-type">{payment.frequency}</div>

      <div className="operation-category">
        <div
          className="operation-category-icon"
          style={{ "--category-color": category.color } as CSSProperties}
          dangerouslySetInnerHTML={{ __html: category.svg }}
        ></div>
      </div>

      <div className="operation-amount">
        {formatCurrency(payment.amount, locale, currency)}
      </div>
    </div>
  );
}
