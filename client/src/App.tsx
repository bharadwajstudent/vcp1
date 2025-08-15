import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import CaretakerDashboard from "@/pages/caretaker/dashboard";
import CaretakerRequests from "@/pages/caretaker/requests";
import CaretakerHistory from "@/pages/caretaker/history";
import CaretakerPayments from "@/pages/caretaker/payments";
import CaretakerProfile from "@/pages/caretaker/profile";
import DoctorDashboard from "@/pages/doctor/dashboard";
import DoctorReferrals from "@/pages/doctor/referrals";
import DoctorMarketing from "@/pages/doctor/marketing";
import DoctorProfile from "@/pages/doctor/profile";
import AdminOverview from "@/pages/admin/overview";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <div className="flex">
        <Sidebar userRole={user?.role} />
        <main className="flex-1 min-w-0">
          <Switch>
            {user?.role === 'caretaker' && (
              <>
                <Route path="/" component={CaretakerDashboard} />
                <Route path="/caretaker/dashboard" component={CaretakerDashboard} />
                <Route path="/caretaker/requests" component={CaretakerRequests} />
                <Route path="/caretaker/history" component={CaretakerHistory} />
                <Route path="/caretaker/payments" component={CaretakerPayments} />
                <Route path="/caretaker/profile" component={CaretakerProfile} />
              </>
            )}
            {user?.role === 'doctor' && (
              <>
                <Route path="/" component={DoctorDashboard} />
                <Route path="/doctor/dashboard" component={DoctorDashboard} />
                <Route path="/doctor/referrals" component={DoctorReferrals} />
                <Route path="/doctor/marketing" component={DoctorMarketing} />
                <Route path="/doctor/profile" component={DoctorProfile} />
              </>
            )}
            <Route path="/admin/overview" component={AdminOverview} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
