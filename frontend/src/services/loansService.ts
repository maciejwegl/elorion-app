import type {
  ActiveLoan,
  LoanOffer,
  RepaymentInstallment,
} from "../types/products-types";
import { isNonEmptyString, isRecord } from "../utils/helpers";
import { apiRequest } from "./apiRequest";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseRepaymentInstallment(
  value: unknown,
  loanIndex: number,
  installmentIndex: number,
): RepaymentInstallment {
  if (
    !isRecord(value) ||
    !isFiniteNumber(value.installmentNumber) ||
    !isNonEmptyString(value.dueDate) ||
    !isFiniteNumber(value.days) ||
    !isFiniteNumber(value.payment) ||
    !isFiniteNumber(value.principalPayment) ||
    !isFiniteNumber(value.interestPayment) ||
    !isFiniteNumber(value.remainingPrincipal)
  ) {
    throw new Error(
      `Repayment installment at index ${installmentIndex} for active loan at index ${loanIndex} is invalid.`,
    );
  }

  return {
    installmentNumber: value.installmentNumber,
    dueDate: value.dueDate,
    days: value.days,
    payment: value.payment,
    principalPayment: value.principalPayment,
    interestPayment: value.interestPayment,
    remainingPrincipal: value.remainingPrincipal,
  };
}

function parseActiveLoan(value: unknown, index: number): ActiveLoan {
  if (!isRecord(value)) {
    throw new Error(`Active loan data at index ${index} is invalid.`);
  }

  const referenceRate = value.referenceRate;

  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.name) ||
    !isNonEmptyString(value.productType) ||
    !isFiniteNumber(value.principal) ||
    !isNonEmptyString(value.currency) ||
    !isNonEmptyString(value.purpose) ||
    !isNonEmptyString(value.interestType) ||
    !isFiniteNumber(value.interestRate) ||
    !isRecord(referenceRate) ||
    !isNonEmptyString(referenceRate.indicator) ||
    !isFiniteNumber(referenceRate.value) ||
    !isNonEmptyString(referenceRate.updatedAt) ||
    (referenceRate.name !== null && !isNonEmptyString(referenceRate.name)) ||
    (referenceRate.source !== null &&
      !isNonEmptyString(referenceRate.source)) ||
    !isNonEmptyString(value.referenceRateIndicator) ||
    !isFiniteNumber(value.variableInterestMargin) ||
    !isFiniteNumber(value.rateRevisionMonths) ||
    !isFiniteNumber(value.installments) ||
    !isFiniteNumber(value.monthlyPayment) ||
    !isFiniteNumber(value.repaymentDay) ||
    !isNonEmptyString(value.repaymentAccountId) ||
    (value.repaymentSchedule !== undefined &&
      !Array.isArray(value.repaymentSchedule)) ||
    !isNonEmptyString(value.nextPaymentDate) ||
    !isNonEmptyString(value.status) ||
    !isNonEmptyString(value.createdAt)
  ) {
    throw new Error(`Active loan data at index ${index} is invalid.`);
  }

  return {
    id: value.id,
    name: value.name,
    productType: value.productType,
    principal: value.principal,
    currency: value.currency,
    purpose: value.purpose,
    interestType: value.interestType,
    interestRate: value.interestRate,
    referenceRate: {
      indicator: referenceRate.indicator,
      value: referenceRate.value,
      updatedAt: referenceRate.updatedAt,
      ...(referenceRate.name !== null && { name: referenceRate.name }),
      ...(referenceRate.source !== null && {
        source: referenceRate.source,
      }),
    },
    referenceRateIndicator: value.referenceRateIndicator,
    variableInterestMargin: value.variableInterestMargin,
    rateRevisionMonths: value.rateRevisionMonths,
    installments: value.installments,
    monthlyPayment: value.monthlyPayment,
    repaymentDay: value.repaymentDay,
    repaymentAccountId: value.repaymentAccountId,
    ...(value.repaymentSchedule !== undefined && {
      repaymentSchedule: value.repaymentSchedule.map(
        (installment, installmentIndex) =>
          parseRepaymentInstallment(installment, index, installmentIndex),
      ),
    }),
    nextPaymentDate: value.nextPaymentDate,
    status: value.status,
    createdAt: value.createdAt,
  };
}

export async function fetchActiveLoans(): Promise<ActiveLoan[]> {
  const responseData = await apiRequest<unknown>("/api/loans/active");

  if (!Array.isArray(responseData)) {
    throw new Error("The active loans API returned an invalid response.");
  }

  return responseData.map((activeLoan, index) =>
    parseActiveLoan(activeLoan, index),
  );
}

export async function fetchLoanOffer(): Promise<LoanOffer> {
  const value = await apiRequest<unknown>("/api/loans/offer");

  if (!isRecord(value) || !isRecord(value.commission)) {
    throw new Error("The loan offer API returned an invalid response.");
  }

  const { fixed, variable } = value.commission;

  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.name) ||
    !isFiniteNumber(value.minAmount) ||
    !isFiniteNumber(value.maxAmount) ||
    !isFiniteNumber(value.minInstallments) ||
    !isFiniteNumber(value.maxInstallments) ||
    !isFiniteNumber(value.fixedInterestRate) ||
    !isFiniteNumber(value.variableInterestRate) ||
    !isFiniteNumber(value.variableInterestMargin) ||
    !isFiniteNumber(value.fixedInterestMargin) ||
    !isNonEmptyString(value.currency) ||
    (value.referenceRateIndicator !== null &&
      !isNonEmptyString(value.referenceRateIndicator)) ||
    !isFiniteNumber(value.rateRevisionMonths) ||
    !isRecord(fixed) ||
    !isNonEmptyString(fixed.type) ||
    !isFiniteNumber(fixed.value) ||
    !isRecord(variable) ||
    !isNonEmptyString(variable.type) ||
    !isFiniteNumber(variable.value) ||
    (value.apr !== null && !isFiniteNumber(value.apr)) ||
    !isNonEmptyString(value.status) ||
    (value.validUntil !== null && !isNonEmptyString(value.validUntil)) ||
    (value.lastCalculatedAt !== null &&
      !isNonEmptyString(value.lastCalculatedAt))
  ) {
    throw new Error("The loan offer API returned an invalid response.");
  }

  return {
    id: value.id,
    name: value.name,
    minAmount: value.minAmount,
    maxAmount: value.maxAmount,
    minInstallments: value.minInstallments,
    maxInstallments: value.maxInstallments,
    fixedInterestRate: value.fixedInterestRate,
    variableInterestRate: value.variableInterestRate,
    variableInterestMargin: value.variableInterestMargin,
    fixedInterestMargin: value.fixedInterestMargin,
    currency: value.currency,
    referenceRateIndicator: value.referenceRateIndicator,
    rateRevisionMonths: value.rateRevisionMonths,
    commission: {
      fixed: { type: fixed.type, value: fixed.value },
      variable: { type: variable.type, value: variable.value },
    },
    apr: value.apr,
    status: value.status,
    validUntil: value.validUntil,
    lastCalculatedAt: value.lastCalculatedAt,
  };
}

export async function fetchLoanHistory(): Promise<unknown[]> {
  const responseData = await apiRequest<unknown>("/api/loans/history");

  if (!Array.isArray(responseData)) {
    throw new Error("The loan history API returned an invalid response.");
  }

  return responseData;
}
