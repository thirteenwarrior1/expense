/**
 * Export utilities - CSV, Excel-like, and tax report generation
 */

import type { Expense } from "@/types";
import { getFiscalYear } from "./currency";

export function exportToCSV(
  expenses: Expense[],
  filename: string = "expenses.csv"
): void {
  const headers = [
    "Date",
    "Description",
    "Category",
    "Amount",
    "Payment Method",
    "Status",
    "Taxable",
    "Notes",
  ];
  const rows = expenses.map((e) => [
    e.date,
    e.description,
    e.category,
    e.amount.toFixed(2),
    e.paymentMethod,
    e.status,
    e.isTaxable ? "Yes" : "No",
    e.notes || "",
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
  downloadBlob(csv, filename, "text/csv;charset=utf-8");
}

export function exportToExcel(expenses: Expense[], filename?: string): void {
  const html = buildExcelHTML(expenses);
  const blob = new Blob(
    ["\ufeff", html],
    { type: "application/vnd.ms-excel;charset=utf-8" }
  );
  downloadBlob(
    blob,
    filename || `expenses-${new Date().toISOString().split("T")[0]}.xls`,
    "application/vnd.ms-excel"
  );
}

function buildExcelHTML(expenses: Expense[]): string {
  const headers = [
    "Date",
    "Description",
    "Category",
    "Amount",
    "Payment Method",
    "Status",
    "Taxable",
    "Notes",
  ];
  const rows = expenses.map((e) => [
    e.date,
    e.description,
    e.category,
    e.amount.toFixed(2),
    e.paymentMethod,
    e.status,
    e.isTaxable ? "Yes" : "No",
    e.notes || "",
  ]);
  return `
<table xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
  <tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>
  ${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
</table>`;
}

export function exportTaxReport(
  expenses: Expense[],
  fiscalYear?: string
): void {
  const fy = fiscalYear || getFiscalYear();
  const taxable = expenses.filter((e) => e.isTaxable);
  const totalTaxable = taxable.reduce((s, e) => s + e.amount, 0);
  const byCategory = taxable.reduce(
    (acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    },
    {} as Record<string, number>
  );

  const lines = [
    `Tax Report - FY ${fy}`,
    `Generated: ${new Date().toLocaleString()}`,
    "",
    "SUMMARY",
    `Total Taxable Expenses: ₹${totalTaxable.toFixed(2)}`,
    `Number of Taxable Items: ${taxable.length}`,
    "",
    "BY CATEGORY",
    ...Object.entries(byCategory).map(
      ([cat, amt]) => `  ${cat}: ₹${amt.toFixed(2)}`
    ),
    "",
    "DETAILED LIST",
    "Date,Description,Category,Amount",
    ...taxable.map((e) =>
      [e.date, e.description, e.category, e.amount.toFixed(2)].join(",")
    ),
  ];
  const csv = lines.join("\n");
  downloadBlob(
    csv,
    `tax-report-FY-${fy}.csv`,
    "text/csv;charset=utf-8"
  );
}

function downloadBlob(
  content: Blob | string,
  filename: string,
  mimeType: string
): void {
  const blob =
    typeof content === "string" ? new Blob([content], { type: mimeType }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
