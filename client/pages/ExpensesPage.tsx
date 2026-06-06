import { useState, useMemo } from "react";
import { Expense, ExpenseCategory } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
// currency fixed to INR only; hook not needed
import { logAction } from "@/lib/auditLog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, Edit2, Download, Filter, Search } from "lucide-react";
import { ExpenseModal } from "@/components/dashboard/ExpenseModal";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrencyWithDecimals } from "@/lib/currency";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { Input } from "@/components/ui/input";
import { demoExpenses } from "@/data/demoData";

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
    category: "transport",
    date: "2024-01-14",
    description: "Uber to office",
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
  {
    id: "6",
    amount: 250,
    category: "professional",
    date: "2024-01-10",
    description: "Software subscription",
    paymentMethod: "card",
    status: "approved",
    isTaxable: true,
  },
  {
    id: "7",
    amount: 1500,
    category: "healthcare",
    date: "2024-01-09",
    description: "Medical checkup",
    paymentMethod: "bank_transfer",
    status: "approved",
    isTaxable: true,
  },
  {
    id: "8",
    amount: 500,
    category: "education",
    date: "2024-01-08",
    description: "Online course fees",
    paymentMethod: "card",
    status: "pending",
    isTaxable: true,
  },
];

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  food: "bg-orange-100 text-orange-800",
  transport: "bg-blue-100 text-blue-800",
  utilities: "bg-yellow-100 text-yellow-800",
  entertainment: "bg-purple-100 text-purple-800",
  shopping: "bg-pink-100 text-pink-800",
  healthcare: "bg-red-100 text-red-800",
  education: "bg-green-100 text-green-800",
  professional: "bg-indigo-100 text-indigo-800",
  travel: "bg-cyan-100 text-cyan-800",
  accommodation: "bg-amber-100 text-amber-800",
  office_supplies: "bg-slate-100 text-slate-800",
  subscriptions: "bg-violet-100 text-violet-800",
  other: "bg-gray-100 text-gray-800",
};

export default function ExpensesPage() {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  // currency context returns INR, not used directly
  const isDemo = typeof localStorage !== "undefined" && localStorage.getItem("is_demo_user") === "true";
  const [expenses, setExpenses] = useState<Expense[]>(() => (isDemo ? demoExpenses : defaultExpenses));
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | "all">(
    "all"
  );

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const matchesSearch =
        expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        filterCategory === "all" || expense.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchTerm, filterCategory]);

  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const taxable = filteredExpenses
      .filter((e) => e.isTaxable)
      .reduce((sum, e) => sum + e.amount, 0);
    const approved = filteredExpenses.filter((e) => e.status === "approved").length;
    const pending = filteredExpenses.filter((e) => e.status === "pending").length;

    return { total, taxable, approved, pending };
  }, [filteredExpenses]);

  const handleAddExpense = (expenseData: Omit<Expense, "id">) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `${Date.now()}`,
    };
    setExpenses([newExpense, ...expenses]);
    setShowExpenseModal(false);
    if (user) logAction(user.email, "create_expense", `Added: ${expenseData.description}`);
    addNotification({
      type: "success",
      title: "Expense Added",
      message: `${expenseData.description} - ₹${expenseData.amount}`,
    });
  };

  const handleEditExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setShowExpenseModal(true);
  };

  const handleSaveExpense = (expenseData: Omit<Expense, "id">) => {
    if (selectedExpense) {
      setExpenses(
        expenses.map((e) =>
          e.id === selectedExpense.id ? { ...expenseData, id: e.id } : e
        )
      );
      setSelectedExpense(null);
      if (user) logAction(user.email, "update_expense", `Updated: ${expenseData.description}`);
    }
    setShowExpenseModal(false);
  };

  const handleDeleteExpense = (id: string) => {
    const exp = expenses.find((e) => e.id === id);
    setExpenses(expenses.filter((e) => e.id !== id));
    if (user && exp) logAction(user.email, "delete_expense", `Deleted: ${exp.description}`);
    addNotification({
      type: "warning",
      title: "Expense Deleted",
      message: "The expense has been removed",
    });
  };

  const handleCloseModal = () => {
    setShowExpenseModal(false);
    setSelectedExpense(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
          <p className="text-gray-500">Manage and track all your expenses</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrencyWithDecimals(stats.total)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Taxable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrencyWithDecimals(stats.taxable)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Approved
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approved}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <CardTitle>All Expenses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2 md:flex-row md:gap-4">
              <div className="relative flex-1 md:flex-none md:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search expenses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) =>
                  setFilterCategory(e.target.value as ExpenseCategory | "all")
                }
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="all">All Categories</option>
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="utilities">Utilities</option>
                <option value="entertainment">Entertainment</option>
                <option value="shopping">Shopping</option>
                <option value="healthcare">Healthcare</option>
                <option value="education">Education</option>
                <option value="professional">Professional</option>
                <option value="travel">Travel</option>
                <option value="accommodation">Accommodation</option>
                <option value="office_supplies">Office Supplies</option>
                <option value="subscriptions">Subscriptions</option>
                <option value="other">Other</option>
              </select>
            </div>
            <Button
              onClick={() => setShowExpenseModal(true)}
              className="w-full md:w-auto"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </div>

          {filteredExpenses.length === 0 ? (
            <EmptyState
              icon={<Download className="h-16 w-16" />}
              title="No expenses found"
              description={
                searchTerm || filterCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Start tracking your expenses"
              }
            />
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50 dark:bg-slate-900">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Taxable</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell className="font-medium">
                        {new Date(expense.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{expense.description}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            CATEGORY_COLORS[expense.category]
                          }`}
                        >
                          {expense.category}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrencyWithDecimals(expense.amount)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            expense.status === "approved"
                              ? "bg-green-100 text-green-800"
                              : expense.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {expense.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        {expense.isTaxable ? (
                          <span className="text-sm font-medium text-green-600">
                            Yes
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500">No</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleEditExpense(expense)}
                            className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(expense.id)}
                            className="p-1 hover:bg-red-100 dark:hover:bg-red-950 text-red-600 dark:text-red-400 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense Modal */}
      {showExpenseModal && (
        <ExpenseModal
          expense={selectedExpense}
          onClose={handleCloseModal}
          onSave={selectedExpense ? handleSaveExpense : handleAddExpense}
        />
      )}

      {/* Floating Action Button */}
      <FloatingActionButton
        onClick={() => {
          setSelectedExpense(null);
          setShowExpenseModal(true);
        }}
      />
    </div>
  );
}
