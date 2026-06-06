import { useEffect, useRef } from "react";
import type { Budget } from "@/types";
import type { Notification } from "@/context/NotificationContext";

export function useBudgetAlerts(
  budgets: Budget[],
  addNotification: (n: Omit<Notification, "id" | "timestamp" | "read">) => void
) {
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    budgets.forEach((b) => {
      const pct = (b.spent / b.limit) * 100;
      const key = `${b.id}-${pct >= 100 ? 100 : pct >= 80 ? 80 : 0}`;
      if (notifiedRef.current.has(key)) return;

      if (pct >= 100) {
        addNotification({
          type: "error",
          title: "Budget Exceeded",
          message: `${b.category} budget exceeded (₹${b.spent.toFixed(0)} of ₹${b.limit})`,
        });
        notifiedRef.current.add(key);
      } else if (pct >= 80) {
        addNotification({
          type: "warning",
          title: "Budget Alert",
          message: `${b.category} is at ${pct.toFixed(0)}% (₹${b.spent.toFixed(0)} of ₹${b.limit})`,
        });
        notifiedRef.current.add(key);
      }
    });
  }, [budgets, addNotification]);
}
