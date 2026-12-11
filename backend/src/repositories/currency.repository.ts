import { FinwireCurrencyResponse } from "../types/currency.types";

const FINWIRE_FX_URL = "https://public-api.finwire.pl/v1/series/fx";

export async function fetchCurrencyRates(): Promise<FinwireCurrencyResponse> {
  const response = await fetch(FINWIRE_FX_URL);

  if (!response.ok) {
    throw new Error(
      `Finwire API error ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as FinwireCurrencyResponse;

  if (!data.data || !Array.isArray(data.data.entries) || !data.meta) {
    throw new Error("Invalid response structure from Finwire API");
  }
  return data;
}
