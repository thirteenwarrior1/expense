// Indian Tax Year: April to March
export interface Expense {
  id: string;
  amount: number; // In INR
  category: ExpenseCategory;
  date: string;
  description: string;
  paymentMethod: "cash" | "card" | "bank_transfer" | "upi";
  notes?: string;
  status: "pending" | "approved" | "rejected";
  isTaxable: boolean;
  invoiceNumber?: string;
  gst?: number; // GST percentage if applicable
}

export type ExpenseCategory =
  | "food"
  | "transport"
  | "utilities"
  | "entertainment"
  | "shopping"
  | "healthcare"
  | "education"
  | "professional"
  | "travel"
  | "accommodation"
  | "office_supplies"
  | "subscriptions"
  | "other";

export interface Budget {
  id: string;
  category: ExpenseCategory;
  limit: number; // In INR
  spent: number; // In INR
  month: string;
  fiscalYear: string; // e.g., "2024-2025"
  color?: string;
}

export interface ExpenseInsights {
  monthOverMonthChange: number;
  highestCategory: {
    category: ExpenseCategory;
    amount: number;
  };
  peakSpendingDay: string;
  savingsSuggestions: string[];
  averageDailySpend: number;
  totalTaxableExpenses: number;
  estimatedTaxBenefit: number;
}

// Indian Tax Related Types
export interface TaxableExpense {
  expenseId: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  isTaxDeductible: boolean;
  section: string; // Income Tax section
}

export interface TaxSummary {
  fiscalYear: string; // e.g., "2024-2025"
  totalExpenses: number;
  totalTaxableExpenses: number;
  estimatedTaxBenefit: number;
  reportUrl?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  panNumber?: string;
  businessType?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  targetId: string;
  targetType: "expense" | "budget" | "user" | "approval";
  timestamp: string;
  details?: Record<string, any>;
}
