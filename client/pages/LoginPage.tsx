import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  TrendingUp,
  AlertCircle,
  Loader2,
  ArrowRight,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Zap,
  BarChart3,
  Shield,
} from "lucide-react";
// theme can be toggled by the user via header/settings

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  // no theme-specific state needed here; global theme handles it
  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all fields");
        setIsLoading(false);
        return;
      }

      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = (type: "user" | "admin" | "demo") => {
    if (type === "demo") {
      setEmail("demo@expenspy.com");
      setPassword("demo123");
      return;
    }
    setEmail(type === "admin" ? "admin@example.com" : "user@example.com");
    setPassword("password");
  };

  const handleDemoLogin = async () => {
    setEmail("demo@expenspy.com");
    setPassword("demo123");
    setError("");
    setIsLoading(true);
    try {
      await login("demo@expenspy.com", "demo123");
      navigate("/dashboard");
    } catch {
      setError("Demo login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
<div className="min-h-screen bg-gradient-to-br from-amber-600 via-orange-500 to-emerald-600 dark:from-amber-900 dark:via-orange-700 dark:to-emerald-900 flex flex-col overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-orange-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-yellow-500/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-6">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
            <TrendingUp className="h-6 w-6 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl sm:text-2xl font-bold text-white">ExpenseSpy</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Left Side - Features */}
          <div className="hidden md:block text-white space-y-8">
            <div>
              <h1 className="text-5xl font-bold mb-4 leading-tight">
                Smart Expense Management
              </h1>
              <p className="text-xl text-blue-100">
                Track, analyze, and optimize your spending with advanced analytics
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-start gap-4 group">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Advanced Analytics</h3>
                  <p className="text-blue-100 text-sm">
                    Powerful insights into your spending patterns
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Real-time Tracking</h3>
                  <p className="text-blue-100 text-sm">
                    Instant updates and notifications for all transactions
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Secure & Private</h3>
                  <p className="text-blue-100 text-sm">
                    Your financial data is encrypted and protected
                  </p>
                </div>
              </div>
            </div>

            {/* Testimonial */}
            <div className="border-l-4 border-blue-400 pl-4">
              <p className="text-blue-100 italic">
                "ExpenseSpy helped me save 30% more every month with better spending insights."
              </p>
              <p className="text-sm text-blue-300 mt-2">— Satisfied User</p>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="w-full max-w-sm mx-auto">
            <div className="rounded-2xl bg-white/10 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-slate-800 shadow-2xl p-8 hover:border-white/30 transition-all duration-300">
              {/* Form Header */}
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Welcome</h2>
                <p className="text-blue-100">Sign in to your ExpenseSpy account</p>
              </div>

              {/* Error Alert */}
              {error && (
                <div role="alert" className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/50 flex gap-3 animate-shake">
                  <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-200">{error}</p>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Field */}
                <div className="relative">
                  <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="w-full pl-10 bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:border-blue-400 focus:bg-white/20"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="relative">
                  <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="w-full pl-10 pr-10 bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:border-blue-400 focus:bg-white/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Sign In Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-6 font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 group"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>

              {/* Try Demo - Instant login with sample data */}
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="w-full mt-4 px-4 py-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-100 text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Zap className="h-4 w-4" />
                Try Demo Account (instant login with sample data)
              </button>

              {/* Quick Login Buttons */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => quickLogin("user")}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/20 text-white text-sm font-medium transition-colors"
                >
                  user@example.com
                </button>
                <button
                  type="button"
                  onClick={() => quickLogin("admin")}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/20 text-white text-sm font-medium transition-colors"
                >
                  admin@example.com
                </button>
              </div>

              {/* Signup Link */}
              <div className="mt-8 pt-6 border-t border-white/10 text-center">
                <p className="text-white/70 text-sm">
                  Don't have an account?{" "}
                  <Link
                    to="/signup"
                    className="text-blue-300 hover:text-blue-200 font-medium transition-colors"
                  >
                    Sign up here
                  </Link>
                </p>
              </div>
            </div>

            {/* Footer Info */}
            <div className="mt-6 text-center text-white/60 text-xs">
              <p>© 2024 ExpenseSpy. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center py-4 text-blue-200/80 text-sm">
        <p>Developed by <span className="font-semibold text-white">Sandesh Sanjay Kamble</span> · B.Sc. IT – 3rd Year</p>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
