import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Clock, Search, Filter } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Request } from "@shared/schema";

export default function CaretakerRequests() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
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

  const { data: requests = [], isLoading: requestsLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    enabled: !!user,
    retry: false,
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      try {
        await apiRequest("PATCH", `/api/requests/${id}`, { status });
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
      queryClient.invalidateQueries({ queryKey: ["/api/caretaker/metrics"] });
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

  const filteredRequests = requests.filter(request => {
    const matchesStatus = statusFilter === "all" || request.status === statusFilter;
    const matchesSearch = !searchQuery || 
      request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.details?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.area?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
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
  };

  const handleStatusChange = (id: string, status: string) => {
    updateRequestMutation.mutate({ id, status });
  };

  if (isLoading || requestsLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-200 h-8 w-48 rounded"></div>
          <div className="bg-gray-200 h-12 rounded"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-200 h-32 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="caretaker-requests">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
          My Requests
        </h1>
        <p className="text-gray-600" data-testid="page-subtitle">
          Manage and track all your service requests
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6 rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search requests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl"
                  data-testid="input-search"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="rounded-xl" data-testid="select-status-filter">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="NEW">New</SelectItem>
                  <SelectItem value="ACCEPTED">Accepted</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardContent className="p-8 text-center">
              <p className="text-gray-500" data-testid="no-requests">
                No requests found matching your criteria
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredRequests.map((request) => (
            <Card 
              key={request.id} 
              className="rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
              data-testid={`request-card-${request.id}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(request.status)} data-testid={`request-status-${request.id}`}>
                      {request.status.replace('_', ' ')}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {request.budget && (
                    <span className="text-lg font-semibold text-green-600" data-testid={`request-budget-${request.id}`}>
                      ${request.budget}/hr
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2" data-testid={`request-title-${request.id}`}>
                  {request.title}
                </h3>

                {request.details && (
                  <p className="text-gray-600 mb-4" data-testid={`request-details-${request.id}`}>
                    {request.details}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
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
                          {new Date(request.scheduledAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons based on status */}
                {request.status === 'NEW' && (
                  <div className="flex space-x-3">
                    <Button
                      onClick={() => handleStatusChange(request.id, 'ACCEPTED')}
                      disabled={updateRequestMutation.isPending}
                      className="bg-primary hover:bg-primary-600 text-white rounded-xl"
                      data-testid={`button-accept-${request.id}`}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(request.id, 'CANCELLED')}
                      disabled={updateRequestMutation.isPending}
                      className="rounded-xl"
                      data-testid={`button-decline-${request.id}`}
                    >
                      Decline
                    </Button>
                  </div>
                )}

                {request.status === 'ACCEPTED' && (
                  <Button
                    onClick={() => handleStatusChange(request.id, 'IN_PROGRESS')}
                    disabled={updateRequestMutation.isPending}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl"
                    data-testid={`button-start-${request.id}`}
                  >
                    Start Service
                  </Button>
                )}

                {request.status === 'IN_PROGRESS' && (
                  <Button
                    onClick={() => handleStatusChange(request.id, 'COMPLETED')}
                    disabled={updateRequestMutation.isPending}
                    className="bg-green-500 hover:bg-green-600 text-white rounded-xl"
                    data-testid={`button-complete-${request.id}`}
                  >
                    Mark Complete
                  </Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
