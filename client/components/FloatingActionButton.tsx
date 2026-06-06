import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FABProps {
  onClick: () => void;
  label?: string;
  variant?: "primary" | "secondary";
}

export const FloatingActionButton = ({
  onClick,
  label = "Add",
  variant = "primary",
}: FABProps) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "fixed bottom-6 right-6 md:hidden flex items-center gap-2 h-14 px-4 rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all z-40 font-medium",
        variant === "primary"
          ? "bg-primary hover:bg-blue-700 text-white"
          : "bg-secondary hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white"
      )}
    >
      <Plus className="h-6 w-6" />
      <span className="hidden sm:inline text-sm">{label}</span>
    </button>
  );
};
