import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const NotFound = () => {
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  const returnPath = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <AlertTriangle className="h-16 w-16 text-amber-500" />
        </div>
        <h1 className="text-5xl font-bold text-slate-900 dark:text-white mb-2">
          404
        </h1>
        <p className="text-xl text-slate-700 dark:text-slate-300 mb-2">
          Page Not Found
        </p>
        <p className="text-slate-600 dark:text-slate-400 mb-8">
          Sorry, the page you're looking for doesn't exist.
        </p>
        <Button asChild>
          <Link to={returnPath}>Return to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
