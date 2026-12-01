import { Link } from "react-router-dom";
import "./upcoming-card.css";
import type { PaymentsData, Payment } from "../../../../types/payment-types";
import { useEffect, useState } from "react";
import { formatTransactionDate } from "../../../../utils/dateUtils";
import { OperationsGroup } from "../components/OperationsGroup";
import { UpcomingPaymentRow } from "../components/UpcomingPaymentsRow";
import { groupByDate } from "../../../../utils/groupByDate";
import { fetchPayments } from "../../../../services/paymentsService";

export function UpcomingCard() {
  const [data, setData] = useState<PaymentsData | null>(null);

  useEffect(() => {
    fetchPayments()
      .then((data) => setData(data))
      .catch((error: unknown) => {
        console.error("Failed to load payments data", error);
      });
  }, []);

  const upcomingPayments: Payment[] = data
    ? data.payments
        .filter((payment) => payment.status === "active")
        .sort(
          (a, b) =>
            new Date(a.nextPaymentDate).getTime() -
            new Date(b.nextPaymentDate).getTime(),
        )
        .slice(0, 4)
    : [];

  const groups = data
    ? groupByDate(
        upcomingPayments,
        (payment) => payment.nextPaymentDate,
        data.timezone,
      )
    : {};

  return (
    <div className="card card-glass upcoming-payments">
      <div className="card-header">
        <h4 className="card-heading">Upcoming payments</h4>
        <Link className="btn-card" id="view-payments" to="/app/payments">
          view all
        </Link>
      </div>
      {data ? (
        <div className="operations-list" id="upcoming-payments-list">
          {Object.entries(groups).map(([date, groupPayments]) => (
            <OperationsGroup
              key={date}
              date={formatTransactionDate(date, data.locale, data.timezone)}
            >
              {groupPayments.map((payment) => (
                <UpcomingPaymentRow
                  key={payment.id}
                  payment={payment}
                  locale={data.locale}
                  currency={data.currency}
                />
              ))}
            </OperationsGroup>
          ))}
        </div>
      ) : (
        <div className="operations-list" id="upcoming-payments-list">
          Loading payments…
        </div>
      )}
    </div>
  );
}
