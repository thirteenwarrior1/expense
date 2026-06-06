import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export default function UserTrends() {
  return (
    <Layout userType="user">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Spending Trends & Analytics
              </CardTitle>
              <CardDescription>
                Detailed trend analysis and insights for your expenses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
                <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Trends Page Coming Soon
                </h3>
                <p className="text-gray-600 mb-4">
                  This page will feature advanced trend analysis, spending patterns,
                  forecasts, and detailed insights into your financial habits.
                </p>
                <p className="text-sm text-gray-500">
                  Return to your dashboard to view your expenses and current trends
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
