import { useState, useMemo } from "react";
import { Expense, TaxableExpense } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  IndianRupee,
  Download,
  FileText,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { KPICard } from "@/components/dashboard/KPICard";
import { EmptyState } from "@/components/EmptyState";

// Helper to get Indian FY (April to March)
const getCurrentFY = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  if (month >= 3) {
    // April onwards
    return `${year}-${year + 1}`;
  } else {
    // Jan-March
    return `${year - 1}-${year}`;
  }
};

// Tax deductible categories under Section 80D, 80E, etc.
const TAX_DEDUCTIBLE_CATEGORIES: Record<string, { section: string; deductionLimit?: number }> = {
  healthcare: { section: "80D", deductionLimit: 150000 },
  education: { section: "80E", deductionLimit: 150000 },
  professional: { section: "24", deductionLimit: null },
  office_supplies: { section: "37", deductionLimit: null },
  travel: { section: "37", deductionLimit: null },
  accommodation: { section: "37", deductionLimit: null },
};

const mockExpenses: Expense[] = [
  {
    id: "1",
    amount: 5000,
    category: "healthcare",
    date: "2024-01-15",
    description: "Medical checkup",
    paymentMethod: "card",
    status: "approved",
    isTaxable: true,
  },
  {
    id: "2",
    amount: 25000,
    category: "education",
    date: "2024-02-10",
    description: "Online course",
    paymentMethod: "bank_transfer",
    status: "approved",
    isTaxable: true,
  },
  {
    id: "3",
    amount: 8000,
    category: "professional",
    date: "2024-03-05",
    description: "Software license",
    paymentMethod: "card",
    status: "approved",
    isTaxable: true,
  },
  {
    id: "4",
    amount: 3500,
    category: "food",
    date: "2024-01-20",
    description: "Lunch",
    paymentMethod: "cash",
    status: "approved",
    isTaxable: false,
  },
];

export default function TaxationPage() {
  const currentFY = getCurrentFY();
  const [selectedFY, setSelectedFY] = useState(currentFY);
  const [taxableExpenses, setTaxableExpenses] = useState<TaxableExpense[]>(
    mockExpenses
      .filter((e) => e.isTaxable && e.status === "approved")
      .map((e) => ({
        expenseId: e.id,
        amount: e.amount,
        category: e.category,
        date: e.date,
        isTaxDeductible:
          e.category in TAX_DEDUCTIBLE_CATEGORIES,
        section: TAX_DEDUCTIBLE_CATEGORIES[e.category]?.section || "37",
      }))
  );

  // Calculate tax metrics
  const taxMetrics = useMemo(() => {
    const totalTaxable = taxableExpenses.reduce(
      (sum, e) => sum + (e.isTaxDeductible ? e.amount : 0),
      0
    );
    const totalNonTaxable = taxableExpenses.reduce(
      (sum, e) => sum + (!e.isTaxDeductible ? e.amount : 0),
      0
    );
    const estimatedTaxBenefit = totalTaxable * 0.3; // Approximate 30% tax bracket

    return {
      totalExpenses: taxableExpenses.reduce((sum, e) => sum + e.amount, 0),
      totalTaxableExpenses: totalTaxable,
      totalNonTaxable,
      estimatedTaxBenefit,
    };
  }, [taxableExpenses]);

  const handleExportTaxReport = () => {
    const csv = [
      [
        "Date",
        "Category",
        "Amount (₹)",
        "Tax Deductible",
        "Section",
      ],
      ...taxableExpenses.map((e) => [
        e.date,
        e.category,
        e.amount,
        e.isTaxDeductible ? "Yes" : "No",
        e.section,
      ]),
      [],
      ["Summary"],
      ["Total Taxable Expenses", `₹${taxMetrics.totalTaxableExpenses}`],
      ["Total Non-Taxable", `₹${taxMetrics.totalNonTaxable}`],
      [
        "Estimated Tax Benefit (30% bracket)",
        `₹${taxMetrics.estimatedTaxBenefit.toFixed(0)}`,
      ],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tax-report-fy-${selectedFY}.csv`;
    a.click();
  };

  const fyOptions = [
    "2023-2024",
    "2024-2025",
    "2025-2026",
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
              Taxation & Deductions
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Track tax-deductible expenses under Indian Income Tax sections
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedFY}
              onChange={(e) => setSelectedFY(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-slate-900 dark:text-white"
            >
              {fyOptions.map((fy) => (
                <option key={fy} value={fy}>
                  FY {fy}
                </option>
              ))}
            </select>
            <Button onClick={handleExportTaxReport} className="gap-2">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Expenses"
            value={`₹${taxMetrics.totalExpenses.toLocaleString()}`}
            change={0}
            icon={IndianRupee}
            color="blue"
          />
          <KPICard
            title="Tax Deductible"
            value={`₹${taxMetrics.totalTaxableExpenses.toLocaleString()}`}
            change={0}
            icon={CheckCircle}
            color="green"
          />
          <KPICard
            title="Non-Deductible"
            value={`₹${taxMetrics.totalNonTaxable.toLocaleString()}`}
            change={0}
            icon={AlertCircle}
            color="amber"
          />
          <KPICard
            title="Est. Tax Benefit"
            value={`₹${taxMetrics.estimatedTaxBenefit.toLocaleString()}`}
            change={0}
            icon={TrendingUp}
            color="purple"
          />
        </div>

        {/* Tax Deductible Categories */}
        <Card>
          <CardHeader>
            <CardTitle>Tax Deductible Categories</CardTitle>
            <CardDescription>
              Expenses eligible for deduction under Income Tax Act
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(TAX_DEDUCTIBLE_CATEGORIES).map(
                ([category, details]) => {
                  const categoryTotal = taxableExpenses
                    .filter(
                      (e) => e.category === category && e.isTaxDeductible
                    )
                    .reduce((sum, e) => sum + e.amount, 0);

                  const isWithinLimit =
                    !details.deductionLimit ||
                    categoryTotal <= details.deductionLimit;

                  return (
                    <div
                      key={category}
                      className={`p-4 rounded-lg border ${
                        isWithinLimit
                          ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-900"
                          : "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-900"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-slate-900 dark:text-white capitalize">
                            {category.replace(/_/g, " ")}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Section {details.section}
                          </p>
                        </div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          ₹{categoryTotal.toLocaleString()}
                        </span>
                      </div>

                      {details.deductionLimit && (
                        <div className="mt-2">
                          <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                            Limit: ₹{details.deductionLimit.toLocaleString()}
                          </div>
                          <div className="relative w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isWithinLimit
                                  ? "bg-green-500"
                                  : "bg-amber-500"
                              }`}
                              style={{
                                width: `${Math.min(
                                  (categoryTotal / details.deductionLimit) *
                                    100,
                                  100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </CardContent>
        </Card>

        {/* Taxable Expenses Table */}
        <Card>
          <CardHeader>
            <CardTitle>Taxable Expenses</CardTitle>
            <CardDescription>{taxableExpenses.length} transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {taxableExpenses.length === 0 ? (
              <EmptyState title="No taxable expenses" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Category
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Amount
                      </th>
                      <th className="text-center py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Section
                      </th>
                      <th className="text-center py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                        Deductible
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxableExpenses.map((expense) => (
                      <tr
                        key={expense.expenseId}
                        className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                      >
                        <td className="py-3 px-4">{expense.date}</td>
                        <td className="py-3 px-4 capitalize">
                          {expense.category.replace(/_/g, " ")}
                        </td>
                        <td className="py-3 px-4 text-right font-medium">
                          ₹{expense.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                            {expense.section}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {expense.isTaxDeductible ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mx-auto" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* FY Summary Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              FY {selectedFY} Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                  Total Deductible
                </p>
                <p className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                  ₹{taxMetrics.totalTaxableExpenses.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                  Estimated Tax Savings (30% ITR)
                </p>
                <p className="text-2xl md:text-3xl font-bold text-green-600 dark:text-green-400">
                  ₹{taxMetrics.estimatedTaxBenefit.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                  Effective Tax Rate
                </p>
                <p className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                  ~21%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tax Tips */}
        <Card>
          <CardHeader>
            <CardTitle>💡 Tax Tips for Indian Taxpayers</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                <span>
                  <strong>Section 80D:</strong> Medical insurance premiums can save up to ₹1,50,000 in deductions
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                <span>
                  <strong>Section 80E:</strong> Interest on education loans is 100% deductible without limit
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                <span>
                  <strong>Section 24:</strong> Home loan interest for self-occupied property up to ₹2,00,000
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                <span>
                  Keep receipts and invoices for all taxable expenses for IT compliance
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
