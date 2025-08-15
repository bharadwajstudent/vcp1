import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import AvailabilityToggle from "@/components/dashboard/availability-toggle";
import KPICards from "@/components/dashboard/kpi-cards";
import LiveRequestsStream from "@/components/dashboard/live-requests-stream";
import ActivityFeed from "@/components/dashboard/activity-feed";

export default function CaretakerDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-8">
          <div className="bg-gray-200 h-32 rounded-2xl"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-24 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="caretaker-dashboard">
      {/* Availability Toggle Header */}
      <div className="mb-8">
        <AvailabilityToggle />
      </div>

      {/* KPI Cards */}
      <div className="mb-8">
        <KPICards />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Live Requests Stream */}
        <LiveRequestsStream />

        {/* Activity Feed */}
        <ActivityFeed />
      </div>
    </div>
  );
}
