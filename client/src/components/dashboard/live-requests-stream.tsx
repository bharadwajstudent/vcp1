import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Request } from "@shared/schema";

export default function LiveRequestsStream() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests = [] } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    enabled: !!user && user.role === 'caretaker',
    refetchInterval: 30000, // Simulate real-time updates
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/requests/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/caretaker/metrics"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update request",
        variant: "destructive",
      });
    },
  });

  const handleAccept = (id: string) => {
    updateRequestMutation.mutate({ id, status: 'ACCEPTED' });
    toast({
      title: "Request Accepted",
      description: "You have successfully accepted this request",
    });
  };

  const handleReject = (id: string) => {
    updateRequestMutation.mutate({ id, status: 'CANCELLED' });
    toast({
      title: "Request Declined",
      description: "You have declined this request",
    });
  };

  const newRequests = requests.filter(req => req.status === 'NEW');

  return (
    <Card className="lg:col-span-2 rounded-2xl shadow-sm border border-gray-100">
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
        {newRequests.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500" data-testid="no-requests">
              No new requests available
            </p>
          </div>
        ) : (
          newRequests.map((request) => (
            <div
              key={request.id}
              className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow duration-200 animate-slide-in"
              data-testid={`request-card-${request.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    NEW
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
              
              {request.details && (
                <p className="text-sm text-gray-600 mb-3" data-testid={`request-details-${request.id}`}>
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
                        {new Date(request.scheduledAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex space-x-3">
                <Button
                  onClick={() => handleAccept(request.id)}
                  disabled={updateRequestMutation.isPending}
                  className="flex-1 bg-primary hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-xl transition-colors duration-150"
                  data-testid={`button-accept-${request.id}`}
                >
                  {updateRequestMutation.isPending ? "Accepting..." : "Accept"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleReject(request.id)}
                  disabled={updateRequestMutation.isPending}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-xl transition-colors duration-150"
                  data-testid={`button-reject-${request.id}`}
                >
                  Decline
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
