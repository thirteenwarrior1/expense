import { useState, useMemo } from "react";
// INR only; currency hook not needed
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
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Download,
  Filter,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { KPICard } from "@/components/dashboard/KPICard";
import { EmptyState } from "@/components/EmptyState";
import { formatCurrency, formatCurrencyWithDecimals } from "@/lib/currency";

// Mock data
const mockUsers = [
  {
    id: "1",
    email: "john@example.com",
    totalSpent: 2450,
    monthlyAverage: 245,
    budgetStatus: "warning",
    transactions: 45,
  },
  {
    id: "2",
    email: "jane@example.com",
    totalSpent: 3200,
    monthlyAverage: 320,
    budgetStatus: "danger",
    transactions: 62,
  },
  {
    id: "3",
    email: "mike@example.com",
    totalSpent: 1850,
    monthlyAverage: 185,
    budgetStatus: "safe",
    transactions: 38,
  },
  {
    id: "4",
    email: "sarah@example.com",
    totalSpent: 2950,
    monthlyAverage: 295,
    budgetStatus: "warning",
    transactions: 55,
  },
];

const mockApprovals = [
  {
    id: "1",
    user: "john@example.com",
    amount: 250,
    category: "travel",
    status: "pending",
    date: "2024-01-15",
  },
  {
    id: "2",
    user: "jane@example.com",
    amount: 450,
    category: "accommodation",
    status: "pending",
    date: "2024-01-14",
  },
];

export default function AdminDashboard() {
  // currency fixed to INR
  const [approvals, setApprovals] = useState(mockApprovals);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");

  // KPI calculations
  const kpis = useMemo(() => {
    const totalUsers = mockUsers.length;
    const totalExpenses = mockUsers.reduce((sum, u) => sum + u.totalSpent, 0);
    const avgExpensePerUser = totalExpenses / totalUsers;
    const totalTransactions = mockUsers.reduce((sum, u) => sum + u.transactions, 0);

    return {
      totalUsers,
      totalExpenses,
      avgExpensePerUser,
      totalTransactions,
    };
  }, []);

  // Chart data
  const monthlyTrendData = [
    { month: "Oct", expenses: 35000, users: 980 },
    { month: "Nov", expenses: 38500, users: 1050 },
    { month: "Dec", expenses: 42000, users: 1120 },
    { month: "Jan", expenses: 45200, users: 1200 },
  ];

  const categoryData = [
    { name: "Food", value: 12500, color: "#3b82f6" },
    { name: "Transport", value: 8200, color: "#10b981" },
    { name: "Entertainment", value: 6800, color: "#f59e0b" },
    { name: "Shopping", value: 10500, color: "#ef4444" },
    { name: "Utilities", value: 5700, color: "#8b5cf6" },
    { name: "Other", value: 1500, color: "#ec4899" },
  ];

  const categoryPerformance = [
    { category: "Food", avg: 125, max: 450, min: 15 },
    { category: "Transport", avg: 85, max: 250, min: 10 },
    { category: "Entertainment", avg: 75, max: 300, min: 20 },
    { category: "Shopping", avg: 110, max: 600, min: 25 },
    { category: "Utilities", avg: 60, max: 200, min: 30 },
  ];

  const spendingVariability = [
    { user: "User 1", variance: 450 },
    { user: "User 2", variance: 620 },
    { user: "User 3", variance: 380 },
    { user: "User 4", variance: 520 },
    { user: "User 5", variance: 290 },
    { user: "User 6", variance: 480 },
  ];

  const handleApprove = (id: string) => {
    setApprovals(
      approvals.map((a) => (a.id === id ? { ...a, status: "approved" as const } : a))
    );
  };

  const handleReject = (id: string) => {
    setApprovals(
      approvals.map((a) => (a.id === id ? { ...a, status: "rejected" as const } : a))
    );
  };

  const handleExportReport = () => {
    // Simplified PDF export
    const csv = [
      ["User", "Total Spent", "Monthly Average", "Transactions"],
      ...mockUsers.map((u) => [
        u.email,
        u.totalSpent,
        u.monthlyAverage,
        u.transactions,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
              System Overview
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Monitor platform usage and user activity
            </p>
          </div>
          <Button onClick={handleExportReport} className="gap-2 w-full sm:w-auto">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Users"
            value={kpis.totalUsers}
            change={8.5}
            icon={Users}
            color="blue"
          />
          <KPICard
            title="Total Expenses"
            value={formatCurrency(kpis.totalExpenses, true)}
            change={5.2}
            icon={TrendingUp}
            color="green"
          />
          <KPICard
            title="Avg per User"
            value={formatCurrency(kpis.avgExpensePerUser)}
            change={2.3}
            icon={AlertCircle}
            color="amber"
          />
          <KPICard
            title="Total Transactions"
            value={kpis.totalTransactions.toString()}
            change={12.5}
            icon={TrendingUp}
            color="purple"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Monthly Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trend</CardTitle>
              <CardDescription>Expenses and active users</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="expenses"
                    stroke="#3b82f6"
                    name="Expenses"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="users"
                    stroke="#10b981"
                    name="Active Users"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
              <CardDescription>Spending by category</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name} ${formatCurrency(value)}`}
                    outerRadius={80}
                    fill="#3b82f6"
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={categoryData[index].color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Category Performance & Variability */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Category Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Category Performance</CardTitle>
              <CardDescription>Average spending by category</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={categoryPerformance} margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="avg" fill="#3b82f6" name="Average" />
                  <Bar dataKey="max" fill="#ef4444" name="Maximum" />
                  <Bar dataKey="min" fill="#10b981" name="Minimum" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Spending Variability */}
          <Card>
            <CardHeader>
              <CardTitle>Spending Variability</CardTitle>
              <CardDescription>Standard deviation by user</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={spendingVariability} margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" />
                  <XAxis dataKey="user" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="variance" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Users & Approvals Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Top Spenders */}
          <Card>
            <CardHeader>
              <CardTitle>Top Spenders</CardTitle>
              <CardDescription>Highest spending users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockUsers
                  .sort((a, b) => b.totalSpent - a.totalSpent)
                  .slice(0, 5)
                  .map((user) => (
                    <div
                      key={user.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {user.email}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {user.transactions} transactions
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {formatCurrency(user.totalSpent)}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {formatCurrency(user.monthlyAverage)}/month
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Pending Approvals */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle>Pending Approvals</CardTitle>
                <CardDescription>{approvals.filter(a => a.status === "pending").length} pending</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-2 w-full sm:w-auto">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
            </CardHeader>
            <CardContent>
              {approvals.length === 0 ? (
                <EmptyState title="No approvals needed" />
              ) : (
                <div className="space-y-3">
                  {approvals
                    .filter(
                      (a) => filterStatus === "all" || a.status === filterStatus
                    )
                    .map((approval) => (
                      <div
                        key={approval.id}
                        className="p-4 rounded-lg border border-slate-200 dark:border-slate-800"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {approval.user}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                              {approval.category}
                            </p>
                          </div>
                          <span
                            className={`text-sm font-semibold ${
                              approval.status === "pending"
                                ? "text-amber-600 dark:text-amber-400"
                                : approval.status === "approved"
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {formatCurrency(approval.amount)}
                          </span>
                        </div>

                        {approval.status === "pending" && (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleApprove(approval.id)}
                              className="flex-1 gap-2"
                            >
                              <CheckCircle className="h-4 w-4" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(approval.id)}
                              className="flex-1 gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                            >
                              <XCircle className="h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        )}

                        {approval.status !== "pending" && (
                          <div className="text-xs font-medium text-slate-600 dark:text-slate-400 capitalize">
                            {approval.status}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>{mockUsers.length} total users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Email
                    </th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Total Spent
                    </th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Monthly Avg
                    </th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Transactions
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mockUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    >
                      <td className="py-3 px-4">{user.email}</td>
                      <td className="py-3 px-4 text-right">
                        {formatCurrency(user.totalSpent)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatCurrency(user.monthlyAverage)}
                      </td>
                      <td className="py-3 px-4 text-right">{user.transactions}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.budgetStatus === "safe"
                              ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                              : user.budgetStatus === "warning"
                                ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                                : "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                          }`}
                        >
                          {user.budgetStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
