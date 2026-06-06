import { ThemeProvider as NextThemeProvider, useTheme as useNextTheme } from "next-themes";
import { ReactNode } from "react";

// re-export types for convenience; next-themes already includes these
export type Theme = "light" | "dark" | "system";

/**
 * The custom ThemeProvider is a thin wrapper around the
 * `next-themes` provider.  We opt into class-based dark
 * mode so that our existing Tailwind `dark:` styles work
 * and we enable system theming by default.
 *
 * Any component can call `useTheme` (re-exported below) to
 * access `theme`, `resolvedTheme`, `setTheme`, etc.
 */
export const ThemeProvider = ({ children }: { children: ReactNode }) => (
  <NextThemeProvider attribute="class" defaultTheme="system" enableSystem>
    {children}
  </NextThemeProvider>
);

// simply proxy to the library hook so that callers don't need
// to import directly from "next-themes" throughout the codebase.
export const useTheme = useNextTheme;

