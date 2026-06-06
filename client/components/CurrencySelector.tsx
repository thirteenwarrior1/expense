import { useCurrency } from "@/context/CurrencyContext";
import { CURRENCY_SYMBOLS } from "@/lib/currency";
import { Globe } from "lucide-react";

// simplified selector that just displays the fixed INR symbol
export const CurrencySelector = () => {
  const { currency } = useCurrency();

  return (
    <div className="flex items-center gap-1">
      <Globe className="h-5 w-5 text-gray-600 dark:text-gray-400" />
      <span className="text-sm font-medium">{CURRENCY_SYMBOLS[currency]} {currency}</span>
    </div>
  );
};
