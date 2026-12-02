import { pool } from "../config/database";
import type { ActiveLoan, LoanOffer } from "../types/loans.types";

type loanRow = Omit<ActiveLoan, "referenceRate" | "repaymentSchedule"> & {
  referenceRateValue: number;
  referenceRateUpdatedAt: string;
  referenceRateName: string | null;
  referenceRateSource: string | null;
};

type offerRow = Omit<LoanOffer, "commission"> & {
  fixedCommissionType: string;
  fixedCommissionValue: number;
  variableCommissionType: string;
  variableCommissionValue: number;
};

export async function findActiveLoansByUserId(
  userId: string,
): Promise<loanRow[]> {
  const result = await pool.query<loanRow>(
    `SELECT
            id,
            name,
            product_type AS "productType",
            principal::float8 AS principal,
            currency,
            purpose,
            interest_type AS "interestType",
            interest_rate::float8 AS "interestRate",
            reference_rate_indicator AS "referenceRateIndicator",
            reference_rate_value::float8 AS "referenceRateValue",
            to_char(reference_rate_updated_at, 'YYYY-MM-DD') AS "referenceRateUpdatedAt",
            reference_rate_name AS "referenceRateName",
            reference_rate_source AS "referenceRateSource",
            variable_interest_margin::float8 AS "variableInterestMargin",
            rate_revision_months AS "rateRevisionMonths",
            installments,
            monthly_payment::float8 AS "monthlyPayment",
            repayment_day AS "repaymentDay",
            repayment_account_id AS "repaymentAccountId",
            to_char(next_payment_date, 'YYYY-MM-DD') AS "nextPaymentDate",
            status,
            created_at AS "createdAt"
        FROM loans
        WHERE user_id = $1
          AND status = 'ACTIVE'
        ORDER BY created_at ASC
        `,
    [userId],
  );

  return result.rows;
}

export async function findLoansOfferByUserId(
  userId: string,
): Promise<offerRow[]> {
  const response = await pool.query<offerRow>(
    `SELECT
            id,
            name,
            min_amount::float8 AS "minAmount",
            max_amount::float8 AS "maxAmount",
            min_installments AS "minInstallments",
            max_installments AS "maxInstallments",
            fixed_interest_rate::float8 AS "fixedInterestRate",
            variable_interest_rate::float8 AS "variableInterestRate",
            variable_interest_margin::float8 AS "variableInterestMargin",
            fixed_interest_margin::float8 AS "fixedInterestMargin",
            currency,
            reference_rate_indicator AS "referenceRateIndicator",
            rate_revision_months AS "rateRevisionMonths",
            fixed_commission_type AS "fixedCommissionType",
            fixed_commission_value::float8 AS "fixedCommissionValue",
            variable_commission_type AS "variableCommissionType",
            variable_commission_value::float8 AS "variableCommissionValue",
            apr::float8 AS apr,
            status,
            valid_until AS "validUntil",
            last_calculated_at AS "lastCalculatedAt"
        FROM loan_offers
        WHERE user_id = $1
          AND status = 'ACTIVE'
        ORDER BY created_at ASC
        `,
    [userId],
  );

  return response.rows;
}
