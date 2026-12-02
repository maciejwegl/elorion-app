import { Link } from "react-router-dom";
import "./upcoming-card.css";
import type { Payment } from "../../../../types/payment-types";
import { formatTransactionDate } from "../../../../utils/dateUtils";
import { OperationsGroup } from "../components/OperationsGroup";
import { UpcomingPaymentRow } from "../components/UpcomingPaymentsRow";
import { groupByDate } from "../../../../utils/groupByDate";
import { useUpcomingPayments } from "../../../../hooks/usePayments";
import { useUserMe } from "../../../../hooks/useUserMe";

export function UpcomingCard() {
  const {
    data: payments,
    isLoading: isPaymentsLoading,
    isError: isPaymentsError,
  } = useUpcomingPayments();

  const {
    data: userMe,
    isLoading: isUserMeLoading,
    isError: isUserMeError,
  } = useUserMe();

  const locale = userMe?.locale ?? "pl-PL";
  const timezone = userMe?.timezone ?? "Europe/Warsaw";
  const currency = userMe?.currency ?? "PLN";

  const isLoading = isPaymentsLoading || isUserMeLoading;
  const isError = isPaymentsError || isUserMeError;

  const upcomingPayments: Payment[] = payments
    ? payments
        .filter((payment) => payment.status === "active")
        .sort(
          (a, b) =>
            new Date(a.nextPaymentDate).getTime() -
            new Date(b.nextPaymentDate).getTime(),
        )
        .slice(0, 4)
    : [];

  const groups = payments
    ? groupByDate(
        upcomingPayments,
        (payment) => payment.nextPaymentDate,
        timezone,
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
      {isLoading ? (
        <div className="operations-list" id="upcoming-payments-list">
          <div className="operations-spinner"></div>
        </div>
      ) : isError && upcomingPayments.length === 0 ? (
        <div className="operations-list" id="upcoming-payments-list">
          Could not load payments.
        </div>
      ) : upcomingPayments.length === 0 ? (
        <div className="operations-list" id="upcoming-payments-list">
          No upcoming payments found.
        </div>
      ) : (
        <div className="operations-list" id="upcoming-payments-list">
          {Object.entries(groups).map(([date, groupPayments]) => (
            <OperationsGroup
              key={date}
              date={formatTransactionDate(date, locale, timezone)}
            >
              {groupPayments.map((payment) => (
                <UpcomingPaymentRow
                  key={payment.id}
                  payment={payment}
                  locale={locale}
                  currency={currency}
                />
              ))}
            </OperationsGroup>
          ))}
        </div>
      )}
    </div>
  );
}
