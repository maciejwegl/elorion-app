import type { PaymentsData } from "../types/payment-types";

const API_URL = "https://6964d378e8ce952ce1f333b5.mockapi.io/api/v1/accounts";

export async function fetchPayments(): Promise<PaymentsData> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Could not load payments (HTTP ${response.status}).`);
  }

  const users = await response.json();
  const settings = users[0].settings;

  return {
    payments: users[0].payments.recurring,
    locale: settings.locale,
    currency: settings.currency,
    timezone: settings.timezone,
  };
}
