import { Budget } from "@/types";
import { AlertCircle, CheckCircle, AlertTriangle } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface BudgetProgressProps {
  budget: Budget;
}

export const BudgetProgress = ({ budget }: BudgetProgressProps) => {
  const percentage = (budget.spent / budget.limit) * 100;
  const remaining = budget.limit - budget.spent;

  let statusColor = "bg-green-500";
  let statusBg = "bg-green-50 dark:bg-green-950";
  let statusText = "text-green-700 dark:text-green-300";
  let statusIcon = CheckCircle;

  if (percentage >= 90) {
    statusColor = "bg-red-500";
    statusBg = "bg-red-50 dark:bg-red-950";
    statusText = "text-red-700 dark:text-red-300";
    statusIcon = AlertCircle;
  } else if (percentage >= 70) {
    statusColor = "bg-amber-500";
    statusBg = "bg-amber-50 dark:bg-amber-950";
    statusText = "text-amber-700 dark:text-amber-300";
    statusIcon = AlertTriangle;
  }

  const StatusIcon = statusIcon;

  return (
    <div className={`${statusBg} p-4 rounded-lg border border-slate-200 dark:border-slate-700`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-medium text-slate-900 dark:text-white capitalize">
            {budget.category}
          </h3>
          <p className={`text-sm ${statusText}`}>
            {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}
          </p>
        </div>
        <StatusIcon className={`h-5 w-5 ${statusText}`} />
      </div>

      {/* Progress Bar */}
      <div className="relative w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full ${statusColor} transition-all duration-300 rounded-full`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      {/* Details */}
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>{percentage.toFixed(0)}% Used</span>
        <span>{formatCurrency(remaining)} Remaining</span>
      </div>
    </div>
  );
};
