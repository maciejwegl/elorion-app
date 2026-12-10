import { fetchCurrencyRates } from "../repositories/currency.repository";
import {
  CurrencyQuote,
  CurrencyQuoteQuery,
  CurrencyRatesCache,
  FinwireCurrencyResponse,
} from "../types/currency.types";

const CACHE_TTL_MS = 30 * 60 * 1000;

let currencyRatesCache: CurrencyRatesCache | null = null;

// Get all available currency rates data

async function getCurrencyRates(): Promise<{
  data: FinwireCurrencyResponse;
  isStale: boolean;
}> {
  if (currencyRatesCache && Date.now() < currencyRatesCache.expiresAt) {
    return {
      data: currencyRatesCache.data,
      isStale: false,
    };
  }

  try {
    const data = await fetchCurrencyRates();
    currencyRatesCache = {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };

    return {
      data,
      isStale: false,
    };
  } catch (error) {
    if (currencyRatesCache) {
      return {
        data: currencyRatesCache.data,
        isStale: true,
      };
    }
    throw error;
  }
}

function normalizeCurrencyCode(currency: string): string {
  return currency.trim().toUpperCase();
}

// Get single currency rate

function getCurrencyRate(
  currency: string,
  response: FinwireCurrencyResponse,
): number {
  if (currency === "PLN") {
    return 1;
  }

  const rate = response.data.entries.find((entry) => entry.code === currency);

  if (!rate || !Number.isFinite(rate.mid) || rate.mid <= 0) {
    throw new Error(`Exchange rate not available for ${currency}`);
  }
  return rate.mid;
}

export async function createCurrencyQuote(
  query: CurrencyQuoteQuery,
): Promise<CurrencyQuote> {
  const fromCurrency = normalizeCurrencyCode(query.from);
  const toCurrency = normalizeCurrencyCode(query.to);
  const amount = query.amount.trim();

  if (!/^[A-Z]{3}$/.test(fromCurrency) || !/^[A-Z]{3}$/.test(toCurrency)) {
    throw new Error("Invalid currency code");
  }

  if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    throw new Error("Invalid amount");
  }

  if (fromCurrency === toCurrency) {
    throw new Error("Source and target currencies must be different");
  }

  const { data, isStale } = await getCurrencyRates();

  const fromRate = getCurrencyRate(fromCurrency, data);
  const toRate = getCurrencyRate(toCurrency, data);

  const exchangeRate = fromRate / toRate;
  const targetAmount = Number(amount) * exchangeRate;

  return {
    fromCurrency,
    toCurrency,
    sourceAmount: Number(amount).toFixed(2),
    targetAmount: targetAmount.toFixed(2),
    exchangeRate: exchangeRate.toFixed(8),
    rateDate: data.meta.asOf ?? data.meta.fetchedAt.slice(0, 10),
    source: data.data.source,
    isStale,
  };
}
