import {
  findPaymentsByUserId,
  findUpcomingPaymentsByUserId,
} from "../repositories/payments.repository";
import { Payment, PaymentQuery, PaymentRow } from "../types/payments.types";

function mapPayment(row: PaymentRow): Payment {
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    type: row.type as Payment["type"],
    sender: {
      name: row.senderName,
      accountNumber: row.senderAccountNumber,
    },
    recipient: {
      name: row.recipientName,
      accountNumber: row.recipientAccountNumber,
    },
    accountId: row.accountId,
    product:
      row.productId !== null &&
      row.productName !== null &&
      row.productType !== null
        ? {
            id: row.productId,
            name: row.productName,
            type: row.productType,
          }
        : null,
    category:
      row.categoryId !== null && row.categoryName !== null
        ? {
            id: row.categoryId,
            name: row.categoryName,
          }
        : null,
    amount: Number(row.amount),
    currency: row.currency,
    frequency: row.frequency,
    startDate: row.startDate,
    nextPaymentDate: row.nextPaymentDate,
    endDate: row.endDate,
    lastExecution: row.lastExecution,
  };
}

export async function getPaymentsByUserId(
  userId: string,
  filters: PaymentQuery,
): Promise<Payment[]> {
  const paymentRows = await findPaymentsByUserId(userId, filters);

  return paymentRows.map(mapPayment);
}

export async function getUpcomingPaymentByUserId(
  userId: string,
): Promise<Payment[]> {
  const upcomingRows = await findUpcomingPaymentsByUserId(userId);

  return upcomingRows.map(mapPayment);
}
