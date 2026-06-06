import { createContext, useContext, ReactNode } from "react";
import { Currency } from "@/lib/currency";

// the app is fixed to Indian Rupee only
interface CurrencyContextType {
  currency: Currency;            // will always be "INR"
  setCurrency: (currency: Currency) => void; // no‑op setter to satisfy existing hooks
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const currency: Currency = "INR";
  const handleSetCurrency = (_: Currency) => {
    // intentionally left blank; currency is fixed to INR
    // future callers will simply ignore this
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency: handleSetCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return context;
};
