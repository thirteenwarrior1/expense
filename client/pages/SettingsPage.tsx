import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme, type Theme } from "@/context/ThemeContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  User,
  Lock,
  Bell,
  Moon,
  Sun,
  Save,
  LogOut,
  FileText,
  DollarSign,
} from "lucide-react";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  // theme is now user‑selectable via next-themes
  // currency remains fixed to INR

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    panNumber: "",
    businessType: "",
  });

  // preferences state; darkMode is always true because theme is locked
  const [preferences, setPreferences] = useState({
    notifications: true,
    emailUpdates: true,
  });

  const { theme, setTheme, resolvedTheme } = useTheme();

  const themeOptions: Theme[] = ["system", "light", "dark"];

  // `theme` and `resolvedTheme` come from next-themes; we mirror
  // them in the form control below when the user makes a choice.

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleProfileChange = (field: string, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handlePreferenceChange = (field: string, value: any) => {
    setPreferences((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
            Settings
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Manage your profile and preferences
          </p>
        </div>

        {/* Success Message */}
        {saveSuccess && (
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 text-green-800 dark:text-green-200">
            ✓ Settings saved successfully!
          </div>
        )}

        {/* Profile Section */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                  Full Name
                </label>
                <Input
                  value={profile.name}
                  onChange={(e) => handleProfileChange("name", e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange("email", e.target.value)}
                  placeholder="your@email.com"
                  disabled
                  className="opacity-70"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                  PAN Number (Optional)
                </label>
                <Input
                  value={profile.panNumber}
                  onChange={(e) =>
                    handleProfileChange("panNumber", e.target.value.toUpperCase())
                  }
                  placeholder="e.g., AAAPA5055K"
                  maxLength={10}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                  Business Type (Optional)
                </label>
                <select
                  value={profile.businessType}
                  onChange={(e) =>
                    handleProfileChange("businessType", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="">Select type...</option>
                  <option value="salaried">Salaried</option>
                  <option value="self-employed">Self-Employed</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="business">Business Owner</option>
                  <option value="student">Student</option>
                </select>
              </div>
            </div>

            <Button onClick={handleSaveProfile} className="gap-2">
              <Save className="h-4 w-4" />
              Save Profile
            </Button>
          </CardContent>
        </Card>

        {/* Preferences Section */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <div>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Customize your experience</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Appearance */}
            <div className="space-y-3">
              <p className="font-medium text-slate-900 dark:text-white">Appearance</p>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as Theme)}
                className="w-full max-w-xs rounded border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                {themeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Current: {resolvedTheme}
              </p>
            </div>

            {/* Notifications */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    Push Notifications
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {preferences.notifications ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  handlePreferenceChange("notifications", !preferences.notifications)
                }
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                  preferences.notifications
                    ? "bg-blue-600"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    preferences.notifications ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Email Updates */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    Weekly Email Summary
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {preferences.emailUpdates ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  handlePreferenceChange("emailUpdates", !preferences.emailUpdates)
                }
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                  preferences.emailUpdates
                    ? "bg-blue-600"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    preferences.emailUpdates ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Currency (fixed) */}
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                <span className="font-medium text-slate-900 dark:text-white">Currency</span>
              </div>
              <p className="text-slate-900 dark:text-white">₹ INR (Indian Rupee) - fixed</p>
            </div>

            <Button onClick={handleSaveProfile} className="gap-2">
              <Save className="h-4 w-4" />
              Save Preferences
            </Button>
          </CardContent>
        </Card>

        {/* Security Section */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Lock className="h-5 w-5 text-red-600 dark:text-red-400" />
            <div>
              <CardTitle>Security</CardTitle>
              <CardDescription>Manage your account security</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <h3 className="font-medium text-slate-900 dark:text-white mb-2">
                Change Password
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Update your password regularly to keep your account secure
              </p>
              <Button variant="outline" className="gap-2">
                <Lock className="h-4 w-4" />
                Change Password
              </Button>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <h3 className="font-medium text-slate-900 dark:text-white mb-2">
                Two-Factor Authentication
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Add an extra layer of security to your account
              </p>
              <Button variant="outline" className="gap-2">
                Enable 2FA
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Developer Credit */}
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
            <CardDescription>ExpenseSpy - Smart Expense Management for India</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Developed by <span className="font-semibold text-slate-900 dark:text-white">Sandesh Sanjay Kamble</span> (B.Sc. IT – 3rd Year)
            </p>
          </CardContent>
        </Card>

        {/* Logout Section */}
        <Card className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-900">
          <CardHeader>
            <CardTitle className="text-red-900 dark:text-red-100">
              Logout
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-800 dark:text-red-200 mb-4">
              Sign out of your account. You'll need to log in again to access ExpenseSpy.
            </p>
            <Button
              onClick={handleLogout}
              className="gap-2 bg-red-600 hover:bg-red-700"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
