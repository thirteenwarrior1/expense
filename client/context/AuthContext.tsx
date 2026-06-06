import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { logAction } from "@/lib/auditLog";
import { DEMO_CREDENTIALS, isDemoUser } from "@/data/demoData";

export type UserRole = "user" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate session persistence
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const isDemo =
          isDemoUser(email) && password === DEMO_CREDENTIALS.password;
        const role: UserRole = email.toLowerCase().includes("admin")
          ? "admin"
          : isDemo
            ? "user"
            : "user";

        const newUser: User = {
          id: isDemo ? "demo-user" : Math.random().toString(36).substring(7),
          email: isDemo ? DEMO_CREDENTIALS.email : email,
          name: isDemo ? "Demo User" : email.split("@")[0],
          role,
        };

        setUser(newUser);
        localStorage.setItem("user", JSON.stringify(newUser));
        if (isDemo) localStorage.setItem("is_demo_user", "true");
        else localStorage.removeItem("is_demo_user");
        logAction(newUser.email, "login", "User logged in successfully");
        resolve();
      }, 300);
    });
  };

  const logout = () => {
    if (user) logAction(user.email, "logout", "User logged out");
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("is_demo_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
