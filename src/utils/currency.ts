import { CurrencyCode } from '../types';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    locale: 'en-IN',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    locale: 'en-US',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    locale: 'de-DE',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    locale: 'en-GB',
  },
};

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(
  amount: number,
  currencyCode: CurrencyCode = 'INR',
  options?: { showSign?: boolean; maximumFractionDigits?: number }
): string {
  const config = CURRENCIES[currencyCode] ?? CURRENCIES.INR;
  const safeAmount = roundMoney(amount);
  const absAmount = Math.abs(safeAmount);
  const maxFrac = options?.maximumFractionDigits ?? 2;

  const formattedNumber = new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: absAmount % 1 === 0 && maxFrac === 2 ? 0 : Math.min(2, maxFrac),
    maximumFractionDigits: maxFrac,
  }).format(absAmount);

  let prefix = '';
  if (safeAmount < 0) {
    prefix = '-';
  } else if (options?.showSign && safeAmount > 0) {
    prefix = '+';
  }

  return `${prefix}${config.symbol}${formattedNumber}`;
}

export function formatCompactCurrency(
  amount: number,
  currencyCode: CurrencyCode = 'INR'
): string {
  const config = CURRENCIES[currencyCode] ?? CURRENCIES.INR;
  const safeAmount = roundMoney(amount);
  const abs = Math.abs(safeAmount);
  const sign = safeAmount < 0 ? '-' : '';

  if (currencyCode === 'INR') {
    if (abs >= 10000000) return `${sign}${config.symbol}${(abs / 10000000).toFixed(1)}Cr`;
    if (abs >= 100000) return `${sign}${config.symbol}${(abs / 100000).toFixed(1)}L`;
    if (abs >= 1000) return `${sign}${config.symbol}${(abs / 1000).toFixed(1)}k`;
  } else {
    if (abs >= 1000000) return `${sign}${config.symbol}${(abs / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `${sign}${config.symbol}${(abs / 1000).toFixed(1)}k`;
  }

  return `${sign}${config.symbol}${Math.round(abs)}`;
}
