import { ReactNode, useState } from "react";
import { useAuth } from "@/context/AuthContext";
// theme is handled globally by next-themes
import { useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const { user } = useAuth();
  // theme is managed via next-themes and html class
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Determine if we should show the layout
  const showLayout = user && !["/login"].includes(location.pathname);

  if (!showLayout) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="h-full">{children}</div>
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </div>
  );
};
