import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string | number;
  change: number;
  icon: LucideIcon;
  color: "blue" | "green" | "amber" | "purple" | "red";
}

const colorClasses = {
  blue: {
    bg: "bg-blue-50 dark:bg-blue-950",
    icon: "text-blue-600 dark:text-blue-400",
    text: "text-blue-700 dark:text-blue-300",
  },
  green: {
    bg: "bg-green-50 dark:bg-green-950",
    icon: "text-green-600 dark:text-green-400",
    text: "text-green-700 dark:text-green-300",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950",
    icon: "text-amber-600 dark:text-amber-400",
    text: "text-amber-700 dark:text-amber-300",
  },
  purple: {
    bg: "bg-purple-50 dark:bg-purple-950",
    icon: "text-purple-600 dark:text-purple-400",
    text: "text-purple-700 dark:text-purple-300",
  },
  red: {
    bg: "bg-red-50 dark:bg-red-950",
    icon: "text-red-600 dark:text-red-400",
    text: "text-red-700 dark:text-red-300",
  },
};

export const KPICard = ({
  title,
  value,
  change,
  icon: Icon,
  color,
}: KPICardProps) => {
  const isPositive = change > 0;
  const colors = colorClasses[color];

  return (
    <div className={cn(
      "rounded-lg border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow"
    )}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
            {title}
          </p>
          <p className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        <div className={cn(colors.bg, "p-3 rounded-lg")}>
          <Icon className={cn("h-6 w-6", colors.icon)} />
        </div>
      </div>

      {change !== 0 && (
        <div className="flex items-center gap-2">
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            isPositive
              ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
              : "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
          )}>
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {Math.abs(change)}% vs last month
          </div>
        </div>
      )}
    </div>
  );
};
