import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TrendingUp } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState<"user" | "admin" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userType === "admin") {
      navigate("/admin");
    } else if (userType === "user") {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <TrendingUp className="h-7 w-7 text-primary-foreground" />
          </div>
          <span className="text-3xl font-bold text-gray-900">ExpenseFlow</span>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-600 mb-8">
            Sign in to manage your expenses
          </p>

          {!userType ? (
            <div className="space-y-3">
              <button
                onClick={() => setUserType("user")}
                className="w-full rounded-lg border-2 border-gray-200 p-4 text-left font-semibold text-gray-700 transition-all hover:border-primary hover:bg-blue-50"
              >
                User Login
              </button>
              <button
                onClick={() => setUserType("admin")}
                className="w-full rounded-lg border-2 border-gray-200 p-4 text-left font-semibold text-gray-700 transition-all hover:border-primary hover:bg-blue-50"
              >
                Admin Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <Input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setUserType(null);
                    setEmail("");
                    setPassword("");
                  }}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button type="submit" className="flex-1">
                  Sign In
                </Button>
              </div>

              <p className="text-center text-sm text-gray-600 mt-4">
                {userType === "admin" ? "Admin Account" : "User Account"}
              </p>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-600 mt-8">
          Manage your finances efficiently with ExpenseFlow
        </p>
      </div>
    </div>
  );
}
