import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, 
  Users, 
  FileText, 
  MapPin, 
  Clock, 
  TrendingUp, 
  Activity,
  UserCheck,
  Building,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  XCircle
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Request, Referral, User, MarketingAsset } from "@shared/schema";

export default function AdminOverview() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [requestFilter, setRequestFilter] = useState("all");
  const [referralFilter, setReferralFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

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

  // Fetch all data needed for admin overview
  const { data: requests = [], isLoading: requestsLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    enabled: !!user,
    retry: false,
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  const { data: referrals = [], isLoading: referralsLoading } = useQuery<Referral[]>({
    queryKey: ["/api/referrals"],
    enabled: !!user,
    retry: false,
    refetchInterval: 30000,
  });

  const { data: marketingAssets = [], isLoading: assetsLoading } = useQuery<MarketingAsset[]>({
    queryKey: ["/api/marketing"],
    enabled: !!user,
    retry: false,
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      try {
        await apiRequest("PATCH", `/api/requests/${id}`, updates);
      } catch (error) {
        if (isUnauthorizedError(error as Error)) {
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
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      toast({
        title: "Success",
        description: "Request updated successfully",
      });
    },
    onError: (error) => {
      if (!isUnauthorizedError(error as Error)) {
        toast({
          title: "Error",
          description: "Failed to update request",
          variant: "destructive",
        });
      }
    },
  });

  const updateMarketingAssetMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      try {
        await apiRequest("PATCH", `/api/marketing/${id}`, { status });
      } catch (error) {
        if (isUnauthorizedError(error as Error)) {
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
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketing"] });
      toast({
        title: "Success",
        description: "Marketing asset updated successfully",
      });
    },
    onError: (error) => {
      if (!isUnauthorizedError(error as Error)) {
        toast({
          title: "Error",
          description: "Failed to update marketing asset",
          variant: "destructive",
        });
      }
    },
  });

  // Calculate metrics
  const totalRequests = requests.length;
  const newRequests = requests.filter(r => r.status === 'NEW').length;
  const activeRequests = requests.filter(r => r.status === 'IN_PROGRESS').length;
  const completedRequests = requests.filter(r => r.status === 'COMPLETED').length;

  const totalReferrals = referrals.length;
  const pendingReferrals = referrals.filter(r => r.status === 'SUBMITTED' || r.status === 'IN_REVIEW').length;
  const assignedReferrals = referrals.filter(r => r.status === 'ASSIGNED').length;

  const pendingAssets = marketingAssets.filter(a => a.status === 'PENDING').length;

  // Filter data based on admin controls
  const filteredRequests = requests
    .filter(request => {
      const matchesFilter = requestFilter === "all" || request.status === requestFilter;
      const matchesSearch = !searchQuery || 
        request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.area?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    })
    .slice(0, 10); // Show only latest 10

  const filteredReferrals = referrals
    .filter(referral => {
      const matchesFilter = referralFilter === "all" || referral.status === referralFilter;
      const matchesSearch = !searchQuery || 
        referral.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        referral.serviceNeeded.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    })
    .slice(0, 10); // Show only latest 10

  const getStatusColor = (status: string, type: 'request' | 'referral') => {
    if (type === 'request') {
      switch (status) {
        case 'NEW':
          return 'bg-blue-100 text-blue-800';
        case 'ACCEPTED':
          return 'bg-green-100 text-green-800';
        case 'IN_PROGRESS':
          return 'bg-yellow-100 text-yellow-800';
        case 'COMPLETED':
          return 'bg-purple-100 text-purple-800';
        case 'CANCELLED':
          return 'bg-red-100 text-red-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    } else {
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
    }
  };

  const handleApproveAsset = (id: string) => {
    updateMarketingAssetMutation.mutate({ id, status: 'APPROVED' });
  };

  const handleRejectAsset = (id: string) => {
    updateMarketingAssetMutation.mutate({ id, status: 'REJECTED' });
  };

  if (isLoading || requestsLoading || referralsLoading || assetsLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-8">
          <div className="bg-gray-200 h-8 w-48 rounded"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-24 rounded-2xl"></div>
            ))}
          </div>
          <div className="bg-gray-200 h-96 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="admin-overview">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
          Admin Overview
        </h1>
        <p className="text-gray-600" data-testid="page-subtitle">
          Monitor platform activity and manage system operations
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="total-requests">
                  {totalRequests}
                </p>
                <p className="text-xs text-green-600">
                  {newRequests} new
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
                  <Activity className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Services</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="active-services">
                  {activeRequests}
                </p>
                <p className="text-xs text-gray-500">
                  In progress
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Referrals</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="total-referrals">
                  {totalReferrals}
                </p>
                <p className="text-xs text-yellow-600">
                  {pendingReferrals} pending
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
                  <Building className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Assets</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="pending-assets">
                  {pendingAssets}
                </p>
                <p className="text-xs text-gray-500">
                  For review
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6 rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search requests, referrals, or users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl"
                  data-testid="input-search"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={requestFilter} onValueChange={setRequestFilter}>
                <SelectTrigger className="rounded-xl" data-testid="select-request-filter">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter Requests" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Requests</SelectItem>
                  <SelectItem value="NEW">New</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Live Requests Stream */}
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardHeader className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-gray-900">
                Live Requests
              </CardTitle>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-500">Live</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500" data-testid="no-requests">
                  No requests found
                </p>
              </div>
            ) : (
              filteredRequests.map((request) => (
                <div
                  key={request.id}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow duration-200"
                  data-testid={`admin-request-${request.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(request.status, 'request')} data-testid={`request-status-${request.id}`}>
                        {request.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {new Date(request.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    {request.budget && (
                      <span className="text-lg font-semibold text-green-600" data-testid={`request-budget-${request.id}`}>
                        ${request.budget}/hr
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-medium text-gray-900 mb-2" data-testid={`request-title-${request.id}`}>
                    {request.title}
                  </h3>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {request.area && (
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span data-testid={`request-area-${request.id}`}>{request.area}</span>
                        </div>
                      )}
                      {request.scheduledAt && (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          <span data-testid={`request-scheduled-${request.id}`}>
                            {new Date(request.scheduledAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                    {request.status === 'NEW' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-primary-600 hover:text-primary-700 rounded-lg"
                        data-testid={`button-assign-${request.id}`}
                      >
                        Assign
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Live Referrals Stream */}
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardHeader className="px-6 py-4 border-b border-gray-100">
            <CardTitle className="text-lg font-semibold text-gray-900">
              Recent Referrals
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {filteredReferrals.length === 0 ? (
              <div className="text-center py-8">
                <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500" data-testid="no-referrals">
                  No referrals found
                </p>
              </div>
            ) : (
              filteredReferrals.map((referral) => (
                <div
                  key={referral.id}
                  className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow duration-200"
                  data-testid={`admin-referral-${referral.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(referral.status, 'referral')} data-testid={`referral-status-${referral.id}`}>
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
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      {referral.patientAge && (
                        <span data-testid={`referral-age-${referral.id}`}>
                          Age: {referral.patientAge}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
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

      {/* Marketing Assets Review Queue */}
      {pendingAssets > 0 && (
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardHeader className="px-6 py-4 border-b border-gray-100">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5" />
              <span>Marketing Assets Pending Review</span>
              <Badge variant="secondary" data-testid="pending-assets-count">
                {pendingAssets}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {marketingAssets
              .filter(asset => asset.status === 'PENDING')
              .slice(0, 5)
              .map((asset) => (
                <div
                  key={asset.id}
                  className="border border-gray-200 rounded-xl p-4 flex items-center justify-between"
                  data-testid={`admin-asset-${asset.id}`}
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 mb-1" data-testid={`asset-type-${asset.id}`}>
                      {asset.type.charAt(0).toUpperCase() + asset.type.slice(1)} Asset
                    </h3>
                    <p className="text-sm text-gray-600" data-testid={`asset-created-${asset.id}`}>
                      Submitted {new Date(asset.createdAt).toLocaleDateString()}
                    </p>
                    {asset.text && (
                      <p className="text-sm text-gray-700 mt-2 line-clamp-2" data-testid={`asset-text-${asset.id}`}>
                        {asset.text}
                      </p>
                    )}
                    {asset.url && (
                      <p className="text-sm text-blue-600 mt-2" data-testid={`asset-url-${asset.id}`}>
                        {asset.url}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      size="sm"
                      onClick={() => handleApproveAsset(asset.id)}
                      disabled={updateMarketingAssetMutation.isPending}
                      className="bg-green-500 hover:bg-green-600 text-white rounded-lg"
                      data-testid={`button-approve-${asset.id}`}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRejectAsset(asset.id)}
                      disabled={updateMarketingAssetMutation.isPending}
                      className="border-red-300 text-red-600 hover:bg-red-50 rounded-lg"
                      data-testid={`button-reject-${asset.id}`}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
