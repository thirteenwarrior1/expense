import { useState } from "react";
import { Plus, X, Upload, RefreshCw, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FABAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  color: string;
}

interface EnhancedFABProps {
  actions?: FABAction[];
  onAddClick: () => void;
}

export const EnhancedFAB = ({ actions = [], onAddClick }: EnhancedFABProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Default actions if none provided
  const defaultActions: FABAction[] = [
    {
      label: "Add Expense",
      icon: <TrendingDown className="h-5 w-5" />,
      onClick: onAddClick,
      color: "bg-blue-500 hover:bg-blue-600",
    },
    {
      label: "Upload Receipt",
      icon: <Upload className="h-5 w-5" />,
      onClick: () => console.log("Upload receipt"),
      color: "bg-green-500 hover:bg-green-600",
    },
    {
      label: "Refresh",
      icon: <RefreshCw className="h-5 w-5" />,
      onClick: () => window.location.reload(),
      color: "bg-purple-500 hover:bg-purple-600",
    },
  ];

  const activeActions = actions.length > 0 ? actions : defaultActions;

  return (
    <div className="fixed bottom-6 right-6 md:hidden z-40">
      {/* Sub-action buttons */}
      {isExpanded && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0"
            onClick={() => setIsExpanded(false)}
            style={{ zIndex: -1 }}
          />

          {/* Action buttons */}
          <div className="absolute bottom-20 right-0 flex flex-col gap-3">
            {activeActions.map((action, index) => (
              <button
                key={index}
                onClick={() => {
                  action.onClick();
                  setIsExpanded(false);
                }}
                className={cn(
                  "flex items-center gap-2 h-12 px-4 rounded-full shadow-lg active:scale-95 transition-all text-white font-medium whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-200",
                  action.color
                )}
              >
                {action.icon}
                <span className="text-sm">{action.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Main FAB button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "flex items-center justify-center h-14 w-14 rounded-full shadow-lg active:scale-95 transition-all text-white font-bold text-xl",
          isExpanded
            ? "bg-red-500 hover:bg-red-600"
            : "bg-blue-500 hover:bg-blue-600"
        )}
      >
        {isExpanded ? (
          <X className="h-6 w-6" />
        ) : (
          <Plus className="h-6 w-6" />
        )}
      </button>
    </div>
  );
};
