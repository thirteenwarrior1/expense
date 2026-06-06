import { useState, useMemo } from "react";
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
  DollarSign,
  TrendingDown,
  Calculator,
  Info,
  Download,
  IndianRupee,
} from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface DeductionCategory {
  section: string;
  name: string;
  amount: number;
  limit: number;
  description: string;
}

interface TaxSlabYear {
  maxIncome: number;
  rate: number;
}

const TAX_SLABS_2024: TaxSlabYear[] = [
  { maxIncome: 300000, rate: 0 },
  { maxIncome: 600000, rate: 0.05 },
  { maxIncome: 900000, rate: 0.1 },
  { maxIncome: 1200000, rate: 0.15 },
  { maxIncome: 1500000, rate: 0.2 },
  { maxIncome: Infinity, rate: 0.3 },
];

const DEDUCTION_CATEGORIES: DeductionCategory[] = [
  {
    section: "80D",
    name: "Health Insurance Premium",
    amount: 0,
    limit: 150000,
    description: "Health insurance premiums for self and family",
  },
  {
    section: "80E",
    name: "Education Loan Interest",
    amount: 0,
    limit: Infinity,
    description: "Interest on education loans (no upper limit)",
  },
  {
    section: "80C",
    name: "Life Insurance & Investments",
    amount: 0,
    limit: 150000,
    description: "LIC, PPF, ELSS, Fixed Deposits, etc.",
  },
  {
    section: "80CCD(1)",
    name: "NPS Contribution",
    amount: 0,
    limit: 150000,
    description: "National Pension Scheme contributions",
  },
  {
    section: "24",
    name: "Home Loan Interest",
    amount: 0,
    limit: 200000,
    description: "Interest on home loan for self-occupied property",
  },
  {
    section: "37",
    name: "Professional Expense",
    amount: 0,
    limit: Infinity,
    description: "Professional fees, business expenses, etc.",
  },
];

const SURCHARGE_RATE = 0.15; // 15% surcharge for high income
const CESS_RATE = 0.04; // 4% health and education cess

export default function TaxCalculatorPage() {
  const [grossIncome, setGrossIncome] = useState<number>(1500000);
  const [deductions, setDeductions] = useState<DeductionCategory[]>(
    DEDUCTION_CATEGORIES
  );
  const [age, setAge] = useState<"below60" | "60to80" | "above80">("below60");

  const totalDeductions = useMemo(() => {
    return deductions.reduce((sum, d) => sum + Math.min(d.amount, d.limit), 0);
  }, [deductions]);

  const taxableIncome = useMemo(() => {
    return Math.max(0, grossIncome - totalDeductions);
  }, [grossIncome, totalDeductions]);

  const calculateTax = useMemo(() => {
    let tax = 0;
    let previousLimit = 0;

    for (const slab of TAX_SLABS_2024) {
      if (taxableIncome > previousLimit) {
        const incomeInSlab = Math.min(taxableIncome, slab.maxIncome) - previousLimit;
        tax += incomeInSlab * slab.rate;
        previousLimit = slab.maxIncome;
      } else {
        break;
      }
    }

    return tax;
  }, [taxableIncome]);

  const surcharge = useMemo(() => {
    if (taxableIncome > 5000000) {
      return calculateTax * SURCHARGE_RATE;
    } else if (taxableIncome > 1000000) {
      return calculateTax * 0.1;
    }
    return 0;
  }, [taxableIncome, calculateTax]);

  const cess = useMemo(() => {
    return (calculateTax + surcharge) * CESS_RATE;
  }, [calculateTax, surcharge]);

  const totalTax = useMemo(() => {
    return calculateTax + surcharge + cess;
  }, [calculateTax, surcharge, cess]);

  const effectiveTaxRate = useMemo(() => {
    return taxableIncome > 0 ? (totalTax / taxableIncome) * 100 : 0;
  }, [taxableIncome, totalTax]);

  const handleDeductionChange = (index: number, value: number) => {
    const newDeductions = [...deductions];
    newDeductions[index].amount = Math.max(0, value);
    setDeductions(newDeductions);
  };

  const downloadReport = () => {
    const report = `
ExpenseSpy Tax Calculation Report
=================================

Calculation Date: ${new Date().toLocaleDateString()}

INCOME DETAILS
--------------
Gross Income: ${formatCurrency(grossIncome)}
Total Deductions: ${formatCurrency(totalDeductions)}
Taxable Income: ${formatCurrency(taxableIncome)}

DEDUCTION BREAKDOWN
-------------------
${deductions
  .filter((d) => d.amount > 0)
  .map((d) => `${d.section} (${d.name}): ${formatCurrency(d.amount)}`)
  .join("\n")}

TAX CALCULATION
---------------
Basic Tax: ${formatCurrency(calculateTax)}
Surcharge: ${formatCurrency(surcharge)}
Health & Education Cess: ${formatCurrency(cess)}
Total Tax: ${formatCurrency(totalTax)}

Effective Tax Rate: ${effectiveTaxRate.toFixed(2)}%

This is an estimate for reference only. Please consult a tax professional for actual tax filing.
    `;

    const blob = new Blob([report], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tax-calculator-report-${new Date().getTime()}.txt`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tax Calculator</h1>
          <p className="text-gray-500">
            Calculate your estimated income tax with deductions
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Input Section */}
        <div className="md:col-span-2 space-y-6">
          {/* Income Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Income Details
              </CardTitle>
              <CardDescription>
                Enter your gross income for the financial year
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gross Annual Income
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="number"
                    value={grossIncome}
                    onChange={(e) => setGrossIncome(Number(e.target.value))}
                    className="pl-10"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Age
                </label>
                <div className="flex gap-4">
                  {(
                    [
                      { value: "below60", label: "Below 60" },
                      { value: "60to80", label: "60-80" },
                      { value: "above80", label: "Above 80" },
                    ] as const
                  ).map((option) => (
                    <label key={option.value} className="flex items-center gap-2">
                      <input
                        type="radio"
                        value={option.value}
                        checked={age === option.value}
                        onChange={(e) =>
                          setAge(e.target.value as typeof age)
                        }
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Deductions Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5" />
                Deductions (80C, 80D, 80E, 24, 37)
              </CardTitle>
              <CardDescription>
                Add deductions to reduce your taxable income
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {deductions.map((deduction, index) => (
                <div key={deduction.section} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-sm">
                        {deduction.section}: {deduction.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {deduction.description}
                      </p>
                    </div>
                    {deduction.limit !== Infinity && (
                      <span className="text-xs bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 px-2 py-1 rounded">
                        Max: {formatCurrency(deduction.limit)}
                      </span>
                    )}
                  </div>
                  <Input
                    type="number"
                    value={deduction.amount}
                    onChange={(e) =>
                      handleDeductionChange(index, Number(e.target.value))
                    }
                    placeholder="Enter amount"
                    min="0"
                  />
                  {deduction.amount > deduction.limit &&
                    deduction.limit !== Infinity && (
                      <p className="text-xs text-red-600">
                        ⚠️ Amount exceeds limit. Only {formatCurrency(
                          deduction.limit
                        )}{" "}
                        will be deducted.
                      </p>
                    )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Summary Section */}
        <div className="space-y-6">
          {/* Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Tax Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between pb-2 border-b">
                  <span className="text-gray-600">Gross Income:</span>
                  <span className="font-semibold">
                    {formatCurrency(grossIncome)}
                  </span>
                </div>

                <div className="flex justify-between pb-2 border-b">
                  <span className="text-gray-600">Total Deductions:</span>
                  <span className="font-semibold text-green-600">
                    -{formatCurrency(totalDeductions)}
                  </span>
                </div>

                <div className="flex justify-between pb-2 border-b bg-blue-50 dark:bg-blue-950 p-2 rounded">
                  <span className="font-medium">Taxable Income:</span>
                  <span className="font-bold">
                    {formatCurrency(taxableIncome)}
                  </span>
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Basic Tax:</span>
                    <span>{formatCurrency(calculateTax)}</span>
                  </div>
                  {surcharge > 0 && (
                    <div className="flex justify-between text-xs">
                      <span>Surcharge:</span>
                      <span>{formatCurrency(surcharge)}</span>
                    </div>
                  )}
                  {cess > 0 && (
                    <div className="flex justify-between text-xs">
                      <span>Health & Cess:</span>
                      <span>{formatCurrency(cess)}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-4 border-t-2 border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 p-3 rounded">
                  <span className="font-bold">Total Tax Liability:</span>
                  <span className="font-bold text-red-600">
                    {formatCurrency(totalTax)}
                  </span>
                </div>

                <div className="flex justify-between text-xs pt-2">
                  <span className="text-gray-600">Effective Tax Rate:</span>
                  <span className="font-semibold">
                    {effectiveTaxRate.toFixed(2)}%
                  </span>
                </div>
              </div>

              <Button onClick={downloadReport} className="w-full gap-2">
                <Download className="h-4 w-4" />
                Download Report
              </Button>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-900">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-600" />
                Important Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-700 space-y-2">
              <p>
                ✓ This is an estimate for reference only
              </p>
              <p>
                ✓ Consult a tax professional for accurate filing
              </p>
              <p>
                ✓ Some deductions have conditions and restrictions
              </p>
              <p>
                ✓ Standard deduction of ₹50,000 may apply
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
