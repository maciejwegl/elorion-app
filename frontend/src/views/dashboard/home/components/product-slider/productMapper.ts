import type {
  Account,
  ActiveLoan,
  Card,
  ProductItem,
} from "../../../../../types/products";
import {
  formatAccountIdentifier,
  maskCardNumber,
} from "../../../../../utils/accountHelpers";
import { formatCurrency } from "../../../../../utils/formatCurrency";
import { formatCardDate, formatDate } from "../../../../../utils/formatters";
import {
  getAccountIcon,
  getCardVisual,
  getLoanIcon,
} from "../../../../../utils/productVisuals";

export function mapAccount(account: Account, locale: string): ProductItem {
  const isPrimary = account.id === "primary-account";

  return {
    id: account.id,
    productType: "account",
    logo: getAccountIcon(account),
    name: account.name,
    secondary: formatAccountIdentifier(account),
    badge: isPrimary ? "Primary" : account.currency,
    detailLabel: "Balance:",
    detailValue: formatCurrency(account.balance, locale, account.currency),
  };
}

export function mapCard(
  card: Card,
  accounts: Account[],
  locale: string,
): ProductItem {
  const isCredit = card.productType.includes("credit");
  const linkedAccount = accounts.find(
    (account) => account.id === card.linkedAccountId,
  );

  return {
    id: card.id,
    productType: "card",
    logo: getCardVisual(card),
    name: card.name,
    secondary: maskCardNumber(card.number),
    badge: isCredit ? "Credit" : "Debit",
    detailLabel: isCredit ? "Available" : "Expire",
    detailValue: isCredit
      ? formatCurrency(
          card.availableCredit ?? 0,
          locale,
          linkedAccount?.currency ?? "PLN",
        )
      : formatCardDate(card.expiryDate),
  };
}

export function mapLoan(
  loan: ActiveLoan,
  locale: string,
  timezone: string,
): ProductItem {
  return {
    id: loan.id,
    productType: "loan",
    logo: getLoanIcon(loan),
    name: loan.name,
    secondary: `${loan.installments} installments`,
    badge: "Active",
    detailLabel: "Next due",
    detailValue: formatDate(loan.nextPaymentDate, locale, timezone),
  };
}
