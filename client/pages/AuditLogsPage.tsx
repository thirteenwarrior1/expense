import { useState, useMemo, useEffect } from "react";
import { getAuditLogs } from "@/lib/auditLog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  PlusCircle,
  Trash2,
  Edit3,
  LogIn,
  LogOut,
  Settings,
  Search,
  Filter,
} from "lucide-react";

type AuditLogType = "create" | "update" | "delete" | "login" | "logout" | "settings" | "export";

interface AuditLogDisplay {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  type: AuditLogType;
  details: string;
  ipAddress: string;
  status: "success" | "failed";
}

const mapActionToType = (action: string): AuditLogType => {
  if (action.includes("login")) return "login";
  if (action.includes("logout")) return "logout";
  if (action.includes("create")) return "create";
  if (action.includes("update")) return "update";
  if (action.includes("delete")) return "delete";
  if (action.includes("export")) return "export";
  return "settings";
};

const mapActionToLabel = (action: string): string => {
  const map: Record<string, string> = {
    login: "Logged In",
    logout: "Logged Out",
    create_expense: "Created Expense",
    update_expense: "Updated Expense",
    delete_expense: "Deleted Expense",
    create_budget: "Created Budget",
    update_budget: "Updated Budget",
    create_recurring: "Created Recurring",
    update_recurring: "Updated Recurring",
    export_report: "Exported Report",
    settings_change: "Changed Settings",
  };
  return map[action] || action;
};

const ACTION_ICONS: Record<string, any> = {
  create: PlusCircle,
  update: Edit3,
  delete: Trash2,
  login: LogIn,
  logout: LogOut,
  settings: Settings,
  export: Search,
};

const ACTION_COLORS: Record<string, string> = {
  create: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  update: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  delete: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  login: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  logout: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  settings: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  export: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogDisplay[]>([]);

  useEffect(() => {
    const raw = getAuditLogs();
    const mapped: AuditLogDisplay[] = raw.map((r) => ({
      id: r.id,
      timestamp: new Date(r.timestamp).toLocaleString(),
      user: r.userId,
      action: mapActionToLabel(r.action),
      type: mapActionToType(r.action),
      details: r.details,
      ipAddress: "—",
      status: r.status,
    }));
    if (mapped.length === 0) {
      setLogs([
        {
          id: "1",
          timestamp: new Date().toLocaleString(),
          user: "System",
          action: "No actions yet",
          type: "settings",
          details: "User actions will appear here after you use the app",
          ipAddress: "—",
          status: "success",
        },
      ]);
    } else {
      setLogs(mapped.reverse());
    }
  }, []);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | AuditLogType>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "success" | "failed">("all");

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || log.type === filterType;
      const matchesStatus = filterStatus === "all" || log.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [logs, searchTerm, filterType, filterStatus]);

  const stats = useMemo(() => {
    const successCount = logs.filter((l) => l.status === "success").length;
    const failedCount = logs.filter((l) => l.status === "failed").length;
    const totalActions = logs.length;
    const uniqueUsers = new Set(logs.map((l) => l.user)).size;

    return { successCount, failedCount, totalActions, uniqueUsers };
  }, [logs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
          <p className="text-gray-500">
            Track all activities and changes in your account
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalActions}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Successful
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.successCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Failed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.failedCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Unique Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.uniqueUsers}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
          <CardDescription>
            All activities and changes in the system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2 md:flex-row md:gap-4">
              <div className="relative flex-1 md:flex-none md:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) =>
                  setFilterType(e.target.value as "all" | AuditLogType)
                }
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="all">All Actions</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="settings">Settings</option>
                <option value="export">Export</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as "all" | "success" | "failed")
                }
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="all">All Status</option>
                <option value="success">Success</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {/* Logs Table */}
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50 dark:bg-slate-900">
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <p className="text-gray-500">No logs found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => {
                    const IconComponent = ACTION_ICONS[log.type];
                    return (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-sm">
                          {log.timestamp}
                        </TableCell>
                        <TableCell className="font-medium">
                          {log.user}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-3 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${
                                ACTION_COLORS[log.type]
                              }`}
                            >
                              <IconComponent className="h-3 w-3" />
                              {log.action}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.details}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {log.ipAddress}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${
                              log.status === "success"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            }`}
                          >
                            {log.status === "success" ? "✓ Success" : "✗ Failed"}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
