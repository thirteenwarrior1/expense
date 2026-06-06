/**
 * Demo data for demonstration and testing
 * Used when logging in as demo@expenspy.com
 */

import type { Expense, Budget } from "@/types";

export const DEMO_CREDENTIALS = {
  email: "demo@expenspy.com",
  password: "demo123",
};

export const isDemoUser = (email: string) =>
  email.toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase();

// Generate dates for current month (dynamic for demo)
function getDemoMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export const demoExpenses: Expense[] = (() => {
  const month = getDemoMonth();
  return [
    { id: "d1", amount: 425, category: "food", date: `${month}-15`, description: "Restaurant dinner", paymentMethod: "card", status: "approved", isTaxable: false },
    { id: "d2", amount: 1200, category: "shopping", date: `${month}-14`, description: "Groceries - Big Bazaar", paymentMethod: "upi", status: "approved", isTaxable: false },
    { id: "d3", amount: 1850, category: "utilities", date: `${month}-13`, description: "Electricity bill", paymentMethod: "bank_transfer", status: "approved", isTaxable: true },
    { id: "d4", amount: 499, category: "entertainment", date: `${month}-12`, description: "Netflix subscription", paymentMethod: "card", status: "approved", isTaxable: false },
    { id: "d5", amount: 750, category: "transport", date: `${month}-11`, description: "Fuel - Petrol", paymentMethod: "card", status: "approved", isTaxable: false },
    { id: "d6", amount: 2500, category: "healthcare", date: `${month}-10`, description: "Medical checkup", paymentMethod: "upi", status: "approved", isTaxable: true },
    { id: "d7", amount: 1800, category: "education", date: `${month}-08`, description: "Online course", paymentMethod: "card", status: "approved", isTaxable: true },
    { id: "d8", amount: 1200, category: "food", date: `${month}-07`, description: "Weekly groceries", paymentMethod: "upi", status: "approved", isTaxable: false },
    { id: "d9", amount: 350, category: "entertainment", date: `${month}-06`, description: "Movie tickets", paymentMethod: "card", status: "approved", isTaxable: false },
    { id: "d10", amount: 4500, category: "professional", date: `${month}-05`, description: "Software license", paymentMethod: "bank_transfer", status: "approved", isTaxable: true },
    { id: "d11", amount: 280, category: "food", date: `${month}-04`, description: "Cafe lunch", paymentMethod: "card", status: "approved", isTaxable: false },
    { id: "d12", amount: 3200, category: "subscriptions", date: `${month}-01`, description: "Internet + Phone", paymentMethod: "bank_transfer", status: "approved", isTaxable: true },
  ];
})();

export const demoBudgets: Budget[] = (() => {
  const month = getDemoMonth();
  const fy = new Date().getMonth() >= 3
    ? `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
    : `${new Date().getFullYear() - 1}-${new Date().getFullYear()}`;
  return [
    { id: "db1", category: "food", limit: 5000, spent: 1955, month, fiscalYear: fy },
    { id: "db2", category: "shopping", limit: 3000, spent: 1200, month, fiscalYear: fy },
    { id: "db3", category: "utilities", limit: 2500, spent: 1850, month, fiscalYear: fy },
    { id: "db4", category: "entertainment", limit: 2000, spent: 849, month, fiscalYear: fy },
    { id: "db5", category: "transport", limit: 2000, spent: 750, month, fiscalYear: fy },
    { id: "db6", category: "healthcare", limit: 5000, spent: 2500, month, fiscalYear: fy },
  ];
})();
