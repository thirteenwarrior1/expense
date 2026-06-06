/**
 * Audit log service - records user actions for compliance
 * In production, this would send to a backend API
 */

export type AuditAction =
  | "login"
  | "logout"
  | "create_expense"
  | "update_expense"
  | "delete_expense"
  | "create_budget"
  | "update_budget"
  | "create_recurring"
  | "update_recurring"
  | "export_report"
  | "settings_change";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  action: AuditAction;
  details: string;
  status: "success" | "failed";
}

const STORAGE_KEY = "expensetracker_audit_logs";
const MAX_LOGS = 500;

function getLogs(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLogs(logs: AuditLogEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(-MAX_LOGS)));
}

export function logAction(
  userId: string,
  action: AuditAction,
  details: string,
  status: "success" | "failed" = "success"
): void {
  const entry: AuditLogEntry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    timestamp: new Date().toISOString(),
    userId,
    action,
    details,
    status,
  };
  const logs = [...getLogs(), entry];
  saveLogs(logs);
}

export function getAuditLogs(): AuditLogEntry[] {
  return getLogs();
}
