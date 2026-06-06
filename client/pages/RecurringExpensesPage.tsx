import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
// INR only; no currency hook necessary
import { logAction } from "@/lib/auditLog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  RefreshCw,
  Plus,
  Trash2,
  Edit2,
  Play,
  Pause,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  category: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
  nextDueDate: string;
  lastExecuted: string;
  status: "active" | "paused" | "completed";
  totalOccurrences: number;
  remainingOccurrences: number;
}

const mockRecurringExpenses: RecurringExpense[] = [
  {
    id: "1",
    name: "Internet Bill",
    amount: 999,
    category: "utilities",
    frequency: "monthly",
    nextDueDate: "2024-02-01",
    lastExecuted: "2024-01-01",
    status: "active",
    totalOccurrences: 12,
    remainingOccurrences: 11,
  },
  {
    id: "2",
    name: "Netflix Subscription",
    amount: 649,
    category: "subscriptions",
    frequency: "monthly",
    nextDueDate: "2024-02-05",
    lastExecuted: "2024-01-05",
    status: "active",
    totalOccurrences: 12,
    remainingOccurrences: 10,
  },
  {
    id: "3",
    name: "Gym Membership",
    amount: 2500,
    category: "healthcare",
    frequency: "monthly",
    nextDueDate: "2024-02-10",
    lastExecuted: "2024-01-10",
    status: "active",
    totalOccurrences: 12,
    remainingOccurrences: 9,
  },
  {
    id: "4",
    name: "Insurance Premium",
    amount: 15000,
    category: "healthcare",
    frequency: "quarterly",
    nextDueDate: "2024-04-01",
    lastExecuted: "2024-01-01",
    status: "active",
    totalOccurrences: 4,
    remainingOccurrences: 3,
  },
  {
    id: "5",
    name: "Annual Subscription",
    amount: 5000,
    category: "subscriptions",
    frequency: "yearly",
    nextDueDate: "2024-12-15",
    lastExecuted: "2023-12-15",
    status: "active",
    totalOccurrences: 5,
    remainingOccurrences: 4,
  },
];

interface NewRecurringForm {
  name: string;
  amount: string;
  category: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
  occurrences: string;
}

const FREQUENCY_LABELS = {
  daily: "Every Day",
  weekly: "Every Week",
  monthly: "Every Month",
  quarterly: "Every Quarter",
  yearly: "Every Year",
};

export default function RecurringExpensesPage() {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  // currency fixed to INR
  const [expenses, setExpenses] = useState<RecurringExpense[]>(
    mockRecurringExpenses
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExpense, setNewExpense] = useState<NewRecurringForm>({
    name: "",
    amount: "",
    category: "utilities",
    frequency: "monthly",
    occurrences: "12",
  });

  const stats = useMemo(() => {
    const active = expenses.filter((e) => e.status === "active").length;
    const monthlyTotal = expenses
      .filter((e) => e.frequency === "monthly" && e.status === "active")
      .reduce((sum, e) => sum + e.amount, 0);
    const yearlyTotal = expenses.reduce((sum, e) => {
      const multiplier = {
        daily: 365,
        weekly: 52,
        monthly: 12,
        quarterly: 4,
        yearly: 1,
      }[e.frequency];
      return sum + e.amount * multiplier;
    }, 0);

    return { active, monthlyTotal, yearlyTotal };
  }, [expenses]);

  const handleAddExpense = () => {
    if (!newExpense.name || !newExpense.amount) {
      addNotification({
        type: "error",
        title: "Validation Error",
        message: "Please fill in name and amount",
      });
      return;
    }

    const recurring: RecurringExpense = {
      id: `${Date.now()}`,
      name: newExpense.name,
      amount: Number(newExpense.amount),
      category: newExpense.category,
      frequency: newExpense.frequency,
      nextDueDate: new Date().toISOString().split("T")[0],
      lastExecuted: new Date().toISOString().split("T")[0],
      status: "active",
      totalOccurrences: Number(newExpense.occurrences),
      remainingOccurrences: Number(newExpense.occurrences),
    };

    setExpenses([...expenses, recurring]);
    setNewExpense({
      name: "",
      amount: "",
      category: "utilities",
      frequency: "monthly",
      occurrences: "12",
    });
    setShowAddModal(false);
    if (user) logAction(user.email, "create_recurring", `Added: ${recurring.name}`);
    addNotification({
      type: "success",
      title: "Recurring Expense Added",
      message: `${recurring.name} - next due ${recurring.nextDueDate}`,
    });
  };

  const handleToggleStatus = (id: string) => {
    setExpenses(
      expenses.map((e) =>
        e.id === id
          ? {
              ...e,
              status: e.status === "active" ? "paused" : "active",
            }
          : e
      )
    );
  };

  const handleDeleteExpense = (id: string) => {
    const item = expenses.find((e) => e.id === id);
    if (confirm("Delete this recurring expense?")) {
      setExpenses(expenses.filter((e) => e.id !== id));
      if (user && item) logAction(user.email, "update_recurring", `Deleted recurring: ${item.name}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Recurring Expenses
          </h1>
          <p className="text-gray-500">
            Automate and manage your recurring payments
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Active Recurring
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Monthly Commitment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.monthlyTotal)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Annual Estimate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.yearlyTotal)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recurring Expenses List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Recurring Payments
            </CardTitle>
            <CardDescription>
              Manage automated recurring expenses
            </CardDescription>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Recurring
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <div className="text-center py-8">
                <RefreshCw className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">
                  No recurring expenses yet. Create one to automate your payments.
                </p>
              </div>
            ) : (
              expenses.map((expense) => (
                <div
                  key={expense.id}
                  className={`p-4 border rounded-lg transition-all ${
                    expense.status === "active"
                      ? "border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                      : "border-gray-100 bg-gray-50 dark:border-slate-800 dark:bg-slate-950 opacity-60"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{expense.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded capitalize">
                          {expense.category}
                        </span>
                        <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-slate-200 px-2 py-0.5 rounded">
                          {FREQUENCY_LABELS[expense.frequency]}
                        </span>
                        {expense.status === "paused" && (
                          <span className="text-xs bg-yellow-100 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-300 px-2 py-0.5 rounded">
                            Paused
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">
                        {formatCurrency(expense.amount)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        per {expense.frequency.slice(0, -1)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Next Due:
                      </p>
                      <p className="font-medium flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {expense.nextDueDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Progress:
                      </p>
                      <p className="font-medium">
                        {expense.totalOccurrences - expense.remainingOccurrences}/
                        {expense.totalOccurrences}
                      </p>
                    </div>
                  </div>

                  <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2 mb-4">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${
                          ((expense.totalOccurrences -
                            expense.remainingOccurrences) /
                            expense.totalOccurrences) *
                          100
                        }%`,
                      }}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(expense.id)}
                      className="flex-1 gap-2"
                    >
                      {expense.status === "active" ? (
                        <>
                          <Pause className="h-4 w-4" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          Resume
                        </>
                      )}
                    </Button>
                    <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteExpense(expense.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-950 text-red-600 dark:text-red-400 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Add Recurring Expense</CardTitle>
              <CardDescription>
                Set up automatic recurring payments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <Input
                  placeholder="e.g., Internet Bill"
                  value={newExpense.name}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount
                </label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, amount: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={newExpense.category}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      category: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                >
                  <option value="utilities">Utilities</option>
                  <option value="subscriptions">Subscriptions</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="education">Education</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency
                </label>
                <select
                  value={newExpense.frequency}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      frequency: e.target.value as any,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Occurrences
                </label>
                <Input
                  type="number"
                  placeholder="12"
                  value={newExpense.occurrences}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      occurrences: e.target.value,
                    })
                  }
                />
              </div>
              <div className="flex gap-2 justify-end pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleAddExpense}>Create</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
