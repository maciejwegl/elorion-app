// External API singe currency rate

export interface FinwireCurrencyRate {
  code: string;
  mid: number;
  bid: number | null;
  ask: number | null;
  change: number;
  changePct: number;
}

// External API response

export interface FinwireCurrencyResponse {
  data: {
    source: string;
    source_type: string;
    count: number;
    entries: FinwireCurrencyRate[];
  };
  meta: {
    datasetId: string;
    source: string;
    sourceUrl: string;
    license: string;
    asOf: string | null;
    fetchedAt: string;
    citation: string;
    docsUrl: string;
  };
}

// Internal currency rate

export interface CurrencyRate {
  currency: string;
  rate: number;
  date: string;
}

export interface CurrencyConversion {
  fromCurrency: string;
  toCurrency: string;
  sourceAmount: string;
  targetAmount: string;
  exchangeRate: string;
  rateDate: string;
}

export interface CurrencyQuote extends CurrencyConversion {
  source: string;
  isStale: boolean;
}

export interface CurrencyRatesCache {
  data: FinwireCurrencyResponse;
  expiresAt: number;
}

export interface CurrencyQuoteQuery {
  from: string;
  to: string;
  amount: string;
}
