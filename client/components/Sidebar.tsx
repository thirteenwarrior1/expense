import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  BarChart3,
  Settings,
  Users,
  TrendingUp,
  X,
  ChevronDown,
  FileText,
  IndianRupee,
  Calculator,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showLogoutMenu, setShowLogoutMenu] = useState(false);

  const isAdmin = user?.role === "admin";
  const dashboardPath = isAdmin ? "/admin" : "/dashboard";

  const navigationItems = isAdmin
    ? [
        {
          href: "/admin",
          label: "Dashboard",
          icon: LayoutDashboard,
        },
        {
          href: "/admin/users",
          label: "Users",
          icon: Users,
        },
        {
          href: "/admin/expenses",
          label: "Expenses",
          icon: BarChart3,
        },
        {
          href: "/admin/taxes",
          label: "Tax Oversight",
          icon: IndianRupee,
        },
        {
          href: "/admin/audit-logs",
          label: "Audit Logs",
          icon: FileText,
        },
      ]
    : [
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
        },
        {
          href: "/expenses",
          label: "Expenses",
          icon: BarChart3,
        },
        {
          href: "/budget",
          label: "Budgets",
          icon: TrendingUp,
        },
        {
          href: "/taxation",
          label: "Taxation",
          icon: IndianRupee,
        },
        {
          href: "/tax-calculator",
          label: "Tax Calculator",
          icon: Calculator,
        },
        {
          href: "/reports",
          label: "Reports",
          icon: FileText,
        },
      ];

  const isActive = (href: string) => location.pathname === href;

  const handleLogout = () => {
    logout();
    setShowLogoutMenu(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-transform duration-300 z-50 flex flex-col lg:relative lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center justify-between mb-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-sidebar-primary-foreground" />
              </div>
              <span className="text-xl font-bold">ExpenseSpy</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1 hover:bg-sidebar-accent rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-4 border-t border-sidebar-border space-y-3">
          <div className="px-4 py-3 rounded-lg bg-sidebar-accent/30">
            <p className="text-xs text-sidebar-foreground/60 uppercase tracking-wide">
              Logged in as
            </p>
            <p className="text-sm font-medium text-sidebar-foreground">
              {user?.email}
            </p>
            <p className="text-xs text-sidebar-foreground/60 capitalize">
              {user?.role} Account
            </p>
          </div>

          <Link
            to="/settings"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sidebar-foreground hover:bg-sidebar-accent/50"
          >
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-sidebar-accent/50 transition-colors text-sidebar-foreground text-sm font-medium"
          >
            <span className="flex items-center gap-2">
              <ChevronDown className="h-4 w-4 rotate-90" />
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};
