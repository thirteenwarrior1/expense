import {
  Tooltip as TooltipPrimitive,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

interface TooltipProps {
  content: string;
  children?: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
}

export const Tooltip = ({ content, children, side = "top" }: TooltipProps) => {
  return (
    <TooltipPrimitive>
      <TooltipTrigger asChild>
        {children || <HelpCircle className="h-4 w-4 cursor-help text-slate-400 dark:text-slate-600" />}
      </TooltipTrigger>
      <TooltipContent side={side}>
        <p>{content}</p>
      </TooltipContent>
    </TooltipPrimitive>
  );
};
