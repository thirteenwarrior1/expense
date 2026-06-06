/**
 * Supported currency (only INR allowed)
 */
export type Currency = "INR";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: "₹",
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  INR: "Indian Rupee",
};

/**
 * Locale mapping for currency formatting (INR only)
 */
const CURRENCY_LOCALE: Record<Currency, string> = {
  INR: "en-IN",
};

/**
 * Format amount in INR with proper localization
 */
export const formatCurrency = (amount: number, compact = false): string => {
  const convertedAmount = amount; // always INR
  const absAmount = Math.abs(convertedAmount);

  // Compact formatting for Indian Rupee
  if (compact) {
    if (absAmount >= 10000000) {
      return `₹${(convertedAmount / 10000000).toFixed(2)}Cr`;
    } else if (absAmount >= 100000) {
      return `₹${(convertedAmount / 100000).toFixed(2)}L`;
    }
  }

  // Standard formatting
  const locale = CURRENCY_LOCALE.INR;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertedAmount);
};

export const formatCurrencyWithDecimals = (amount: number): string => {
  const convertedAmount = amount; // INR only
  const locale = CURRENCY_LOCALE.INR;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertedAmount);
};

/**
 * Convert amount to Indian number system for display
 */
export const toIndianNumber = (amount: number): string => {
  const parts = amount.toString().split(".");
  const integerPart = parts[0];
  const decimalPart = parts[1];

  // Add commas in Indian style (XX,XX,XXX)
  const formatted = integerPart.replace(/\B(?=(\d{2})+(?!\d))/g, ",");

  return decimalPart ? `${formatted}.${decimalPart}` : formatted;
};

/**
 * Get financial year from date
 * Indian FY: April to March
 */
export const getFiscalYear = (date: Date = new Date()): string => {
  const month = date.getMonth(); // 0-11, 0 = January
  const year = date.getFullYear();

  // April (3) to December (11) = current FY
  // January (0) to March (2) = previous FY
  if (month >= 3) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
};

/**
 * Get FY date range (April 1 to March 31)
 */
export const getFiscalYearDateRange = (fy: string): { start: Date; end: Date } => {
  const [startYear] = fy.split("-").map(Number);

  return {
    start: new Date(startYear, 3, 1), // April 1
    end: new Date(startYear + 1, 2, 31), // March 31
  };
};

/**
 * Check if date is in fiscal year
 */
export const isInFiscalYear = (date: Date, fy: string): boolean => {
  const { start, end } = getFiscalYearDateRange(fy);
  return date >= start && date <= end;
};

/**
 * Tax rate constants for India
 */
export const TAX_RATES = {
  SLAB_1: { max: 250000, rate: 0 }, // 0-2.5L
  SLAB_2: { max: 500000, rate: 0.05 }, // 2.5-5L
  SLAB_3: { max: 1000000, rate: 0.2 }, // 5-10L
  SLAB_4: { max: Infinity, rate: 0.3 }, // 10L+
};

/**
 * Calculate effective tax on income
 */
export const calculateTax = (income: number): number => {
  let tax = 0;
  let previousLimit = 0;

  for (const slab of Object.values(TAX_RATES)) {
    if (income > previousLimit) {
      const taxableInThisSlab = Math.min(income, slab.max) - previousLimit;
      tax += taxableInThisSlab * slab.rate;
      previousLimit = slab.max;
    } else {
      break;
    }
  }

  return tax;
};

/**
 * Calculate GST amount
 */
export const calculateGST = (amount: number, gstRate: number = 18): number => {
  return (amount * gstRate) / 100;
};
