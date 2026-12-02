import type { Payment, PaymentQuery } from "../types/payment-types";
import { apiRequest } from "./apiRequest";

export async function fetchPayments(params: PaymentQuery): Promise<Payment[]> {
  const queryParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.set(key, String(value));
    }
  }

  const queryString = queryParams.toString();
  const url = queryString ? `/api/payments?${queryString}` : "/api/payments";

  return apiRequest<Payment[]>(url);
}

export async function fetchUpcomingPayments(): Promise<Payment[]> {
  return apiRequest<Payment[]>("/api/payments/upcoming");
}
