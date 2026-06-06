import { useState, useMemo } from "react";
import { Expense } from "@/types";
// currency is always INR; hook unused
import { useAuth } from "@/context/AuthContext";
import { logAction } from "@/lib/auditLog";
import { exportToCSV, exportToExcel, exportTaxReport } from "@/lib/export";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Download, Calendar, Filter, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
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

const CATEGORY_COLORS: Record<string, string> = {
  food: "#FF8C42",
  transport: "#3B82F6",
  utilities: "#FBBF24",
  entertainment: "#A855F7",
  shopping: "#EC4899",
  healthcare: "#EF4444",
  education: "#10B981",
  professional: "#6366F1",
  travel: "#06B6D4",
  accommodation: "#F59E0B",
  office_supplies: "#64748B",
  subscriptions: "#8B5CF6",
  other: "#9CA3AF",
};

export default function ReportsPage() {
  // INR only, not referenced
  const { user } = useAuth();
  const isDemo = typeof localStorage !== "undefined" && localStorage.getItem("is_demo_user") === "true";
  const mockExpenses = isDemo ? demoExpenses : defaultExpenses;
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  const filteredExpenses = useMemo(() => {
    return mockExpenses.filter((e) => {
      const d = e.date;
      return d >= dateRange.start && d <= dateRange.end;
    });
  }, [dateRange]);

  const spendingByCategory = useMemo(() => {
    const grouped = filteredExpenses.reduce(
      (acc, exp) => {
        const existing = acc.find((c) => c.name === exp.category);
        if (existing) {
          existing.value += exp.amount;
        } else {
          acc.push({ name: exp.category, value: exp.amount });
        }
        return acc;
      },
      [] as Array<{ name: string; value: number }>
    );
    return grouped.sort((a, b) => b.value - a.value);
  }, [filteredExpenses]);

  const spendingTrend = useMemo(() => {
    const dailyData: Record<string, number> = {};
    filteredExpenses.forEach((exp) => {
      const date = new Date(exp.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      dailyData[date] = (dailyData[date] || 0) + exp.amount;
    });
    return Object.entries(dailyData)
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
      .map(([date, amount]) => ({ date, amount }));
  }, [filteredExpenses]);

  const paymentMethodData = useMemo(() => {
    const grouped = filteredExpenses.reduce(
      (acc, exp) => {
        const existing = acc.find((c) => c.name === exp.paymentMethod);
        if (existing) {
          existing.value += exp.amount;
        } else {
          acc.push({ name: exp.paymentMethod, value: exp.amount });
        }
        return acc;
      },
      [] as Array<{ name: string; value: number }>
    );
    return grouped;
  }, [filteredExpenses]);

  const taxableAnalysis = useMemo(() => {
    const taxable = filteredExpenses
      .filter((e) => e.isTaxable)
      .reduce((sum, e) => sum + e.amount, 0);
    const nonTaxable = filteredExpenses
      .filter((e) => !e.isTaxable)
      .reduce((sum, e) => sum + e.amount, 0);
    const total = taxable + nonTaxable;
    return [
      {
        name: "Taxable",
        value: taxable,
        percentage: ((taxable / total) * 100).toFixed(1),
      },
      {
        name: "Non-Taxable",
        value: nonTaxable,
        percentage: ((nonTaxable / total) * 100).toFixed(1),
      },
    ];
  }, [filteredExpenses]);

  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const average = filteredExpenses.length ? total / filteredExpenses.length : 0;
    const highest = filteredExpenses.length
      ? Math.max(...filteredExpenses.map((e) => e.amount))
      : 0;
    const taxableTotal = filteredExpenses
      .filter((e) => e.isTaxable)
      .reduce((sum, e) => sum + e.amount, 0);

    return { total, average, highest, taxableTotal };
  }, [filteredExpenses]);

  const handleExport = (format: "csv" | "excel" | "tax") => {
    if (format === "tax") exportTaxReport(filteredExpenses);
    else if (format === "excel") exportToExcel(filteredExpenses);
    else exportToCSV(filteredExpenses);
    if (user) logAction(user.email, "export_report", `Exported ${format}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
            <p className="text-gray-500">Analyze your spending patterns</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange((p) => ({ ...p, start: e.target.value }))
                }
                className="px-3 py-1.5 rounded border text-sm"
              />
              <span>to</span>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange((p) => ({ ...p, end: e.target.value }))
                }
                className="px-3 py-1.5 rounded border text-sm"
              />
            </div>
            <select
              onChange={(e) => {
                const v = e.target.value;
                if (v) handleExport(v as "csv" | "excel" | "tax");
                e.target.value = "";
              }}
              className="px-3 py-1.5 rounded border text-sm"
            >
              <option value="">Export...</option>
              <option value="csv">CSV</option>
              <option value="excel">Excel</option>
              <option value="tax">Tax Report</option>
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.total)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Average Expense
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.average)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Highest Expense
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.highest)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Taxable Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.taxableTotal)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Spending Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Spending Trend</CardTitle>
            <CardDescription>Daily expenses over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={spendingTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip
                  formatter={(value) => formatCurrency(value as number)}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ fill: "#3B82F6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Spending by Category */}
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
            <CardDescription>Distribution across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={spendingByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) =>
                    `${entry.name}: ${formatCurrency(entry.value)}`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {spendingByCategory.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CATEGORY_COLORS[entry.name] || "#8884d8"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value as number)}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Method Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>Distribution by payment type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paymentMethodData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value) => formatCurrency(value as number)}
                />
                <Bar dataKey="value" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Taxable vs Non-Taxable */}
        <Card>
          <CardHeader>
            <CardTitle>Taxable Analysis</CardTitle>
            <CardDescription>Breakdown of taxable expenses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {taxableAnalysis.map((item) => (
              <div key={item.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-sm text-gray-600">
                    {item.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      item.name === "Taxable" ? "bg-green-500" : "bg-orange-500"
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600">
                  {formatCurrency(item.value)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Top Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Top Categories</CardTitle>
          <CardDescription>Most spent categories this period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {spendingByCategory.slice(0, 5).map((category, index) => (
              <div key={category.name} className="flex items-center gap-4">
                <div className="text-2xl font-bold text-gray-400">
                  #{index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium capitalize">{category.name}</p>
                  <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2 mt-1">
                    <div
                      className="h-2 rounded-full bg-blue-500"
                      style={{
                        width: `${
                          (category.value /
                            Math.max(...spendingByCategory.map((c) => c.value))) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {formatCurrency(category.value)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {(
                      (category.value /
                        spendingByCategory.reduce((sum, c) => sum + c.value, 0)) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
