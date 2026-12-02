import {
  findActiveLoansByUserId,
  findLoansOfferByUserId,
} from "../repositories/loans.repository";
import { ActiveLoan, LoanOffer } from "../types/loans.types";

export async function getActiveLoansByUserId(
  userId: string,
): Promise<ActiveLoan[]> {
  const loansRows = await findActiveLoansByUserId(userId);
  return loansRows.map((loan) => ({
    id: loan.id,
    name: loan.name,
    productType: loan.productType,
    principal: loan.principal,
    currency: loan.currency,
    purpose: loan.purpose,
    interestType: loan.interestType,
    interestRate: loan.interestRate,
    referenceRate: {
      indicator: loan.referenceRateIndicator,
      value: loan.referenceRateValue,
      updatedAt: loan.referenceRateUpdatedAt,
      name: loan.referenceRateName,
      source: loan.referenceRateSource,
    },
    referenceRateIndicator: loan.referenceRateIndicator,
    variableInterestMargin: loan.variableInterestMargin,
    rateRevisionMonths: loan.rateRevisionMonths,
    installments: loan.installments,
    monthlyPayment: loan.monthlyPayment,
    repaymentDay: loan.repaymentDay,
    repaymentAccountId: loan.repaymentAccountId,
    nextPaymentDate: loan.nextPaymentDate,
    status: loan.status,
    createdAt: loan.createdAt,
  }));
}

export async function getLoansOfferByUserId(
  userId: string,
): Promise<LoanOffer[]> {
  const offerRows = await findLoansOfferByUserId(userId);

  return offerRows.map((offer) => ({
    id: offer.id,
    name: offer.name,
    minAmount: offer.minAmount,
    maxAmount: offer.maxAmount,
    minInstallments: offer.minInstallments,
    maxInstallments: offer.maxInstallments,
    fixedInterestRate: offer.fixedInterestRate,
    variableInterestRate: offer.variableInterestRate,
    variableInterestMargin: offer.variableInterestMargin,
    fixedInterestMargin: offer.fixedInterestMargin,
    currency: offer.currency,
    referenceRateIndicator: offer.referenceRateIndicator,
    rateRevisionMonths: offer.rateRevisionMonths,
    commission: {
      fixed: {
        type: offer.fixedCommissionType,
        value: offer.fixedCommissionValue,
      },
      variable: {
        type: offer.variableCommissionType,
        value: offer.variableCommissionValue,
      },
    },
    apr: offer.apr,
    status: offer.status,
    validUntil: offer.validUntil,
    lastCalculatedAt: offer.lastCalculatedAt,
  }));
}
