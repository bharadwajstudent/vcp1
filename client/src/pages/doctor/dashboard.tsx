import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, TrendingUp, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import CreateReferralModal from "@/components/modals/create-referral-modal";
import ActivityFeed from "@/components/dashboard/activity-feed";
import type { Referral } from "@shared/schema";
import type { DoctorMetrics } from "@/lib/types";

export default function DoctorDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [showCreateReferral, setShowCreateReferral] = useState(false);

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

  const { data: referrals = [] } = useQuery<Referral[]>({
    queryKey: ["/api/referrals", { doctorId: user?.id }],
    enabled: !!user && user.role === 'doctor',
    retry: false,
  });

  const { data: metrics } = useQuery<DoctorMetrics>({
    queryKey: ["/api/doctor/metrics"],
    enabled: !!user && user.role === 'doctor',
    retry: false,
  });

  const recentReferrals = referrals.slice(0, 5);

  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `Dr. ${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) return `Dr. ${user.firstName}`;
    if (user?.email) return `Dr. ${user.email.split('@')[0]}`;
    return "Doctor";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
        return 'bg-blue-100 text-blue-800';
      case 'IN_REVIEW':
        return 'bg-yellow-100 text-yellow-800';
      case 'ASSIGNED':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-purple-100 text-purple-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-8">
          <div className="bg-gray-200 h-32 rounded-2xl"></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-24 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="doctor-dashboard">
      {/* Header */}
      <div className="mb-8">
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900" data-testid="welcome-message">
                  {getUserDisplayName()}
                </h1>
                <p className="text-gray-600 mt-1" data-testid="hospital-info">
                  City General Hospital - Orthopedic Surgery
                </p>
              </div>
              <Button
                onClick={() => setShowCreateReferral(true)}
                className="bg-primary hover:bg-primary-600 text-white font-medium py-3 px-6 rounded-xl transition-colors duration-150"
                data-testid="button-create-referral"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Referral
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Referrals</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="total-referrals">
                  {metrics?.totalReferrals || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="conversion-rate">
                  {metrics?.conversionRate || 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Assignment Time</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="avg-assignment-time">
                  {metrics?.avgAssignmentTime || 0}h
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Referrals */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardHeader className="px-6 py-4 border-b border-gray-100">
              <CardTitle className="text-lg font-semibold text-gray-900">
                My Referrals
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4 max-h-96 overflow-y-auto">
              {recentReferrals.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500" data-testid="no-referrals">
                    No referrals yet
                  </p>
                  <p className="text-gray-400 text-sm">
                    Create your first referral to get started
                  </p>
                </div>
              ) : (
                recentReferrals.map((referral) => (
                  <div
                    key={referral.id}
                    className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow duration-200"
                    data-testid={`referral-card-${referral.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(referral.status)} data-testid={`referral-status-${referral.id}`}>
                          {referral.status.replace('_', ' ')}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {new Date(referral.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-2" data-testid={`referral-title-${referral.id}`}>
                      {referral.serviceNeeded.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())} - {referral.patientName}
                    </h3>
                    
                    {referral.notes && (
                      <p className="text-sm text-gray-600 mb-3" data-testid={`referral-notes-${referral.id}`}>
                        {referral.notes}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        {referral.patientAge && (
                          <span data-testid={`referral-age-${referral.id}`}>
                            Age: {referral.patientAge}
                          </span>
                        )}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-primary-600 hover:text-primary-700"
                        data-testid={`button-view-referral-${referral.id}`}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <ActivityFeed />
      </div>

      {/* Create Referral Modal */}
      <CreateReferralModal
        isOpen={showCreateReferral}
        onClose={() => setShowCreateReferral(false)}
      />
    </div>
  );
}
