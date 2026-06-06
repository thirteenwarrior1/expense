import { useState, useMemo } from "react";
import { Budget, ExpenseCategory } from "@/types";
import { useNotification } from "@/context/NotificationContext";
// INR only; currency hook not needed
import { useBudgetAlerts } from "@/hooks/useBudgetAlerts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Edit2, AlertCircle, TrendingUp } from "lucide-react";
import { BudgetProgress } from "@/components/dashboard/BudgetProgress";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrency, formatCurrencyWithDecimals } from "@/lib/currency";
import { demoBudgets } from "@/data/demoData";

const defaultBudgets: Budget[] = [
  { id: "1", category: "food", limit: 300, spent: 210, month: "2024-01", fiscalYear: "2023-2024" },
  { id: "2", category: "shopping", limit: 200, spent: 180, month: "2024-01", fiscalYear: "2023-2024" },
  {
    id: "3",
    category: "utilities",
    limit: 150,
    spent: 85,
    month: "2024-01",
    fiscalYear: "2023-2024",
  },
  {
    id: "4",
    category: "entertainment",
    limit: 100,
    spent: 65,
    month: "2024-01",
    fiscalYear: "2023-2024",
  },
  {
    id: "5",
    category: "transport",
    limit: 250,
    spent: 220,
    month: "2024-01",
    fiscalYear: "2023-2024",
  },
  {
    id: "6",
    category: "healthcare",
    limit: 500,
    spent: 120,
    month: "2024-01",
    fiscalYear: "2023-2024",
  },
];

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: "Food & Dining",
  transport: "Transport",
  utilities: "Utilities",
  entertainment: "Entertainment",
  shopping: "Shopping",
  healthcare: "Healthcare",
  education: "Education",
  professional: "Professional",
  travel: "Travel",
  accommodation: "Accommodation",
  office_supplies: "Office Supplies",
  subscriptions: "Subscriptions",
  other: "Other",
};

export default function BudgetsPage() {
  const { addNotification } = useNotification();
  // currency fixed to INR
  const isDemo = typeof localStorage !== "undefined" && localStorage.getItem("is_demo_user") === "true";
  const [budgets, setBudgets] = useState<Budget[]>(() => (isDemo ? demoBudgets : defaultBudgets));
  const [month, setMonth] = useState("2024-01");

  const filteredBudgets = useMemo(
    () => budgets.filter((b) => b.month === month),
    [budgets, month]
  );

  useBudgetAlerts(filteredBudgets, addNotification);

  const stats = useMemo(() => {
    const totalBudget = filteredBudgets.reduce((sum, b) => sum + b.limit, 0);
    const totalSpent = filteredBudgets.reduce((sum, b) => sum + b.spent, 0);
    const remaining = totalBudget - totalSpent;
    const percentUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    const overBudget = filteredBudgets.filter(
      (b) => b.spent > b.limit
    ).length;

    return { totalBudget, totalSpent, remaining, percentUsed, overBudget };
  }, [filteredBudgets]);

  const handleDeleteBudget = (id: string) => {
    setBudgets(budgets.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
          <p className="text-gray-500">Set and manage your spending budgets</p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium">Month:</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg"
          />
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.totalBudget)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Spent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(stats.totalSpent)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Remaining
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  stats.remaining >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatCurrency(stats.remaining)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.percentUsed.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Over Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.overBudget}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Budget Cards */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Budget Details</CardTitle>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Budget
          </Button>
        </CardHeader>
        <CardContent>
          {filteredBudgets.length === 0 ? (
            <EmptyState
              icon={<TrendingUp className="h-16 w-16" />}
              title="No budgets set"
              description="Create a budget to start tracking your spending"
            />
          ) : (
            <div className="space-y-6">
              {filteredBudgets.map((budget) => {
                const percentUsed = (budget.spent / budget.limit) * 100;
                const isOverBudget = budget.spent > budget.limit;

                return (
                  <div
                    key={budget.id}
                    className="border rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">
                          {CATEGORY_LABELS[budget.category]}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {formatCurrency(budget.spent)} spent of{" "}
                          {formatCurrency(budget.limit)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBudget(budget.id)}
                          className="p-2 hover:bg-red-100 dark:hover:bg-red-950 text-red-600 dark:text-red-400 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span
                          className={`font-medium ${
                            isOverBudget ? "text-red-600" : "text-gray-600"
                          }`}
                        >
                          {percentUsed.toFixed(1)}%
                        </span>
                        {isOverBudget && (
                          <span className="flex items-center gap-1 text-red-600 text-sm">
                            <AlertCircle className="h-4 w-4" />
                            Over budget
                          </span>
                        )}
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            isOverBudget ? "bg-red-500" : "bg-green-500"
                          }`}
                          style={{ width: `${Math.min(percentUsed, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
