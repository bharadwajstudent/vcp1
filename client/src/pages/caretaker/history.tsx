import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Clock, Search, Calendar, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Request } from "@shared/schema";

export default function CaretakerHistory() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");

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
    queryKey: ["/api/requests", { caretakerId: user?.id }],
    enabled: !!user,
    retry: false,
  });

  const completedRequests = requests.filter(request => 
    request.status === 'COMPLETED' && request.caretakerId === user?.id
  );

  const filteredRequests = completedRequests
    .filter(request => {
      const matchesSearch = !searchQuery || 
        request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.details?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.area?.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "recent") {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      } else if (sortBy === "oldest") {
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      } else if (sortBy === "budget") {
        return (Number(b.budget) || 0) - (Number(a.budget) || 0);
      }
      return 0;
    });

  const totalEarnings = completedRequests.reduce((sum, request) => {
    return sum + (Number(request.budget) || 0);
  }, 0);

  if (isLoading || requestsLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-200 h-8 w-48 rounded"></div>
          <div className="bg-gray-200 h-24 rounded-2xl"></div>
          <div className="bg-gray-200 h-12 rounded"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-200 h-32 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="caretaker-history">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
          Service History
        </h1>
        <p className="text-gray-600" data-testid="page-subtitle">
          View your completed services and earnings
        </p>
      </div>

      {/* Summary Card */}
      <Card className="mb-6 rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center sm:text-left">
              <p className="text-sm font-medium text-gray-600">Total Services</p>
              <p className="text-3xl font-bold text-gray-900" data-testid="total-services">
                {completedRequests.length}
              </p>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-sm font-medium text-gray-600">Total Earnings</p>
              <p className="text-3xl font-bold text-green-600" data-testid="total-earnings">
                ${totalEarnings.toFixed(2)}
              </p>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <div className="flex items-center justify-center sm:justify-start mt-1">
                <p className="text-3xl font-bold text-gray-900 mr-2" data-testid="average-rating">
                  4.8
                </p>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < 5 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="mb-6 rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search completed services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl"
                  data-testid="input-search"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="rounded-xl" data-testid="select-sort">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Most Recent</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="budget">Highest Pay</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardContent className="p-8 text-center">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg font-medium mb-2" data-testid="no-history-title">
                No completed services yet
              </p>
              <p className="text-gray-400" data-testid="no-history-description">
                Your completed services will appear here
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredRequests.map((request) => (
            <Card 
              key={request.id} 
              className="rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
              data-testid={`history-card-${request.id}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <Badge className="bg-green-100 text-green-800" data-testid={`service-status-${request.id}`}>
                      COMPLETED
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {new Date(request.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {request.budget && (
                    <div className="text-right">
                      <span className="text-lg font-semibold text-green-600" data-testid={`service-earnings-${request.id}`}>
                        ${request.budget}
                      </span>
                      <p className="text-xs text-gray-500">earned</p>
                    </div>
                  )}
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2" data-testid={`service-title-${request.id}`}>
                  {request.title}
                </h3>

                {request.details && (
                  <p className="text-gray-600 mb-4" data-testid={`service-details-${request.id}`}>
                    {request.details}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    {request.area && (
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span data-testid={`service-area-${request.id}`}>{request.area}</span>
                      </div>
                    )}
                    {request.scheduledAt && (
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        <span data-testid={`service-date-${request.id}`}>
                          {new Date(request.scheduledAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Mock rating display */}
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                    <span className="text-sm text-gray-600 ml-1" data-testid={`service-rating-${request.id}`}>
                      5.0
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Service Duration</span>
                    <span className="font-medium text-gray-900" data-testid={`service-duration-${request.id}`}>
                      3h 30m
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
