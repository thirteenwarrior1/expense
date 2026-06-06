import { useState, useMemo } from "react";
import { Expense, Budget, ExpenseCategory } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
// currency always INR; hook not needed
import { useBudgetAlerts } from "@/hooks/useBudgetAlerts";
import { logAction } from "@/lib/auditLog";
import { exportToCSV, exportToExcel, exportTaxReport } from "@/lib/export";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from "recharts";
import {
  Plus,
  TrendingDown,
  Wallet,
  Target,
  AlertCircle,
  Download,
  Filter,
  X,
  Trash2,
  Edit2,
  Lightbulb,
  HelpCircle,
} from "lucide-react";
import { KPICard } from "@/components/dashboard/KPICard";
import { ExpenseModal } from "@/components/dashboard/ExpenseModal";
import { BudgetProgress } from "@/components/dashboard/BudgetProgress";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrencyWithDecimals, formatCurrency } from "@/lib/currency"; // functions now assume INR
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { demoExpenses, demoBudgets } from "@/data/demoData";

// Default mock data (fallback)
const defaultExpenses: Expense[] = [
  {
    id: "1",
    amount: 45.5,
    category: "food",
    date: "2024-01-15",
    description: "Lunch at cafe",
    paymentMethod: "card",
    status: "approved",
    isTaxable: false,
  },
  {
    id: "2",
    amount: 120,
    category: "shopping",
    date: "2024-01-14",
    description: "Groceries",
    paymentMethod: "card",
    status: "approved",
    isTaxable: false,
  },
  {
    id: "3",
    amount: 80,
    category: "utilities",
    date: "2024-01-13",
    description: "Electric bill",
    paymentMethod: "bank_transfer",
    status: "approved",
    isTaxable: true,
  },
  {
    id: "4",
    amount: 35,
    category: "entertainment",
    date: "2024-01-12",
    description: "Movie ticket",
    paymentMethod: "card",
    status: "approved",
    isTaxable: false,
  },
  {
    id: "5",
    amount: 55,
    category: "food",
    date: "2024-01-11",
    description: "Dinner out",
    paymentMethod: "card",
    status: "approved",
    isTaxable: false,
  },
];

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
];

const CATEGORY_OPTIONS: (ExpenseCategory | "all")[] = [
  "all",
  "food",
  "shopping",
  "utilities",
  "entertainment",
  "transport",
  "healthcare",
  "education",
  "professional",
  "travel",
  "other",
];

const isDemoUser = () => typeof localStorage !== "undefined" && localStorage.getItem("is_demo_user") === "true";

export default function UserDashboard() {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  // currency context always returns "INR" (value not directly used)
  const [expenses, setExpenses] = useState<Expense[]>(
    () => (isDemoUser() ? demoExpenses : defaultExpenses)
  );
  const [budgets, setBudgets] = useState<Budget[]>(
    () => (isDemoUser() ? demoBudgets : defaultBudgets)
  );
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | "all">("all");
  const [filterDateRange, setFilterDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  useBudgetAlerts(budgets, addNotification);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchCategory =
        filterCategory === "all" || e.category === filterCategory;
      const matchStart =
        !filterDateRange.start || e.date >= filterDateRange.start;
      const matchEnd = !filterDateRange.end || e.date <= filterDateRange.end;
      return matchCategory && matchStart && matchEnd;
    });
  }, [expenses, filterCategory, filterDateRange]);

  // Calculate KPIs (from filtered)
  const kpis = useMemo(() => {
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const monthlyExpenses = filteredExpenses
      .filter(
        (e) =>
          new Date(e.date).getMonth() === new Date().getMonth() &&
          new Date(e.date).getFullYear() === new Date().getFullYear()
      )
      .reduce((sum, e) => sum + e.amount, 0);
    const dailyAverage = monthlyExpenses / 30;
    const transactionCount = filteredExpenses.length;

    return {
      totalExpenses,
      monthlyExpenses,
      dailyAverage,
      transactionCount,
    };
  }, [filteredExpenses]);

  // Generate chart data
  const spendingTrendData = [
    { date: "Jan 1", amount: 85, cumulative: 85 },
    { date: "Jan 5", amount: 120, cumulative: 205 },
    { date: "Jan 10", amount: 95, cumulative: 300 },
    { date: "Jan 15", amount: 210, cumulative: 510 },
  ];

  const categoryData = useMemo(() => {
    const grouped = filteredExpenses.reduce(
      (acc, exp) => {
        const cat = acc.find((c) => c.name === exp.category);
        if (cat) {
          cat.value += exp.amount;
        } else {
          acc.push({ name: exp.category, value: exp.amount });
        }
        return acc;
      },
      [] as Array<{ name: string; value: number }>
    );
    return grouped;
  }, [filteredExpenses]);

  const COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
  ];

  // Heatmap data (simplified)
  const heatmapData = Array.from({ length: 7 }, (_, day) => ({
    day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][day],
    spend: Math.random() * 150,
  }));

  // Insights
  const insights = {
    monthOverMonthChange: 12.5,
    highestCategory: { category: "food" as ExpenseCategory, amount: 210 },
    peakSpendingDay: "January 15",
    savingsSuggestions: [
      "Reduce food expenses by setting daily limits",
      "Consider bulk shopping for groceries",
      "Optimize entertainment spending",
    ],
  };

  const handleAddExpense = (expense: Omit<Expense, "id">) => {
    const newExpense: Expense = {
      ...expense,
      id: Date.now().toString(),
    };
    setExpenses([newExpense, ...expenses]);
    setShowExpenseModal(false);
    if (user)
      logAction(user.email, "create_expense", `Added: ${expense.description}`);
    addNotification({
      type: "success",
      title: "Expense Added",
      message: `${expense.description} - ₹${expense.amount}`,
    });
  };

  const handleSaveExpense = (expense: Omit<Expense, "id">) => {
    if (!selectedExpense) return;
    setExpenses(
      expenses.map((e) =>
        e.id === selectedExpense.id ? { ...expense, id: e.id } : e
      )
    );
    setSelectedExpense(null);
    setShowExpenseModal(false);
    if (user)
      logAction(user.email, "update_expense", `Updated: ${expense.description}`);
  };

  const handleEditExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setShowExpenseModal(true);
  };

  const handleDeleteExpense = (id: string) => {
    const exp = expenses.find((e) => e.id === id);
    setExpenses(expenses.filter((e) => e.id !== id));
    if (user && exp)
      logAction(user.email, "delete_expense", `Deleted: ${exp.description}`);
  };

  const handleExport = (format: "csv" | "excel" | "tax") => {
    if (format === "tax") exportTaxReport(filteredExpenses);
    else if (format === "excel") exportToExcel(filteredExpenses);
    else exportToCSV(filteredExpenses);
    if (user)
      logAction(user.email, "export_report", `Exported as ${format.toUpperCase()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Demo Mode Banner */}
        {isDemoUser() && (
          <div className="rounded-lg bg-amber-500/20 border border-amber-400/50 px-4 py-3 text-amber-200 text-sm flex items-center justify-between">
            <span>You are viewing the <strong>Demo Account</strong> with sample data for demonstration.</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
              Your Expenses
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Manage and analyze your spending
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => {
                setSelectedExpense(null);
                setShowExpenseModal(true);
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </Button>
            <div className="flex items-center gap-2">
              <select
                onChange={(e) => {
                  const v = e.target.value;
                  if (v) handleExport(v as "csv" | "excel" | "tax");
                  e.target.value = "";
                }}
                className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800"
              >
                <option value="">Export...</option>
                <option value="csv">CSV</option>
                <option value="excel">Excel</option>
                <option value="tax">Tax Report</option>
              </select>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        {/* Date & Category Filters */}
        <div className="flex flex-wrap gap-4 p-4 bg-slate-100 dark:bg-slate-900 rounded-lg">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">From</label>
            <input
              type="date"
              value={filterDateRange.start}
              onChange={(e) =>
                setFilterDateRange((p) => ({ ...p, start: e.target.value }))
              }
              className="px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">To</label>
            <input
              type="date"
              value={filterDateRange.end}
              onChange={(e) =>
                setFilterDateRange((p) => ({ ...p, end: e.target.value }))
              }
              className="px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Category</label>
            <select
              value={filterCategory}
              onChange={(e) =>
                setFilterCategory(e.target.value as ExpenseCategory | "all")
              }
              className="px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-sm"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Expenses"
            value={formatCurrency(kpis.totalExpenses)}
            change={kpis.monthlyExpenses > 0 ? 5.2 : 0}
            icon={Wallet}
            color="blue"
          />
          <KPICard
            title="Monthly Spend"
            value={formatCurrency(kpis.monthlyExpenses)}
            change={-2.4}
            icon={TrendingDown}
            color="green"
          />
          <KPICard
            title="Daily Average"
            value={formatCurrency(kpis.dailyAverage)}
            change={0}
            icon={Target}
            color="amber"
          />
          <KPICard
            title="Transactions"
            value={kpis.transactionCount.toString()}
            change={12}
            icon={AlertCircle}
            color="purple"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Spending Trend</CardTitle>
              <CardDescription>Last 15 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={spendingTrendData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
              <CardDescription>By percentage</CardDescription>
            </CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: $${value}`}
                      outerRadius={100}
                      fill="#3b82f6"
                      dataKey="value"
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <ChartTooltip formatter={(value) => `$${value}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No expenses yet" />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Budget Management */}
        <Card>
          <CardHeader>
            <CardTitle>Budget Status</CardTitle>
            <CardDescription>Monthly budget vs actual spending</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {budgets.map((budget) => (
                <BudgetProgress key={budget.id} budget={budget} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Insights & Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Month-over-Month Change
                </p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  +{insights.monthOverMonthChange}%
                </p>
              </div>
              <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950">
                <p className="text-sm font-medium text-green-900 dark:text-green-100 mb-1">
                  Highest Spending Category
                </p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 capitalize">
                  {insights.highestCategory.category}
                </p>
                <p className="text-xs text-green-700 dark:text-green-300">
                  {formatCurrency(insights.highestCategory.amount)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <p className="font-medium text-slate-900 dark:text-white">
                Savings Suggestions
              </p>
              {insights.savingsSuggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300"
                >
                  • {suggestion}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Expenses */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Expenses</CardTitle>
              <CardDescription>{filteredExpenses.length} transactions</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {filteredExpenses.length === 0 ? (
              <EmptyState
                title="No expenses yet"
                description="Start tracking your expenses by adding your first transaction"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Category
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Description
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Amount
                      </th>
                      <th className="text-center py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr
                        key={expense.id}
                        className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                      >
                        <td className="py-3 px-4">{expense.date}</td>
                        <td className="py-3 px-4 capitalize">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                            {expense.category}
                          </span>
                        </td>
                        <td className="py-3 px-4">{expense.description}</td>
                        <td className="py-3 px-4 text-right font-medium">
                          {formatCurrencyWithDecimals(expense.amount)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleEditExpense(expense)}
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded inline-block mr-2"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(expense.id)}
                            className="p-1 hover:bg-red-100 dark:hover:bg-red-950 rounded inline-block text-red-600 dark:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense Modal */}
        {showExpenseModal && (
          <ExpenseModal
            expense={selectedExpense}
            onClose={() => {
              setShowExpenseModal(false);
              setSelectedExpense(null);
            }}
            onSave={selectedExpense ? handleSaveExpense : handleAddExpense}
          />
        )}

        {/* Mobile Floating Action Button */}
        <FloatingActionButton
          onClick={() => {
            setSelectedExpense(null);
            setShowExpenseModal(true);
          }}
          label="Expense"
        />
      </div>
    </div>
  );
}
