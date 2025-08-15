import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import CreateReferralModal from "@/components/modals/create-referral-modal";
import type { Referral } from "@shared/schema";

export default function DoctorReferrals() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [showCreateReferral, setShowCreateReferral] = useState(false);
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

  const { data: referrals = [], isLoading: referralsLoading } = useQuery<Referral[]>({
    queryKey: ["/api/referrals", { doctorId: user?.id }],
    enabled: !!user && user.role === 'doctor',
    retry: false,
  });

  const filteredReferrals = referrals.filter(referral => {
    const matchesStatus = statusFilter === "all" || referral.status === statusFilter;
    const matchesSearch = !searchQuery || 
      referral.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      referral.serviceNeeded.toLowerCase().includes(searchQuery.toLowerCase()) ||
      referral.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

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

  const getServiceDisplayName = (service: string) => {
    return service.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (isLoading || referralsLoading) {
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
    <div className="p-4 lg:p-8" data-testid="doctor-referrals">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
            My Referrals
          </h1>
          <p className="text-gray-600" data-testid="page-subtitle">
            Create and manage patient referrals to Vitacure partners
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

      {/* Filters */}
      <Card className="mb-6 rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search referrals by patient name, service, or notes..."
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
                  <SelectItem value="SUBMITTED">Submitted</SelectItem>
                  <SelectItem value="IN_REVIEW">In Review</SelectItem>
                  <SelectItem value="ASSIGNED">Assigned</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List */}
      <div className="space-y-4">
        {filteredReferrals.length === 0 ? (
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardContent className="p-8 text-center">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg font-medium mb-2" data-testid="no-referrals-title">
                {referrals.length === 0 ? "No referrals created yet" : "No referrals found"}
              </p>
              <p className="text-gray-400 mb-4" data-testid="no-referrals-description">
                {referrals.length === 0 
                  ? "Create your first referral to connect patients with quality care partners"
                  : "Try adjusting your search or filter criteria"
                }
              </p>
              {referrals.length === 0 && (
                <Button
                  onClick={() => setShowCreateReferral(true)}
                  className="bg-primary hover:bg-primary-600 text-white rounded-xl"
                  data-testid="button-create-first-referral"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Referral
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredReferrals.map((referral) => (
            <Card 
              key={referral.id} 
              className="rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
              data-testid={`referral-card-${referral.id}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(referral.status)} data-testid={`referral-status-${referral.id}`}>
                      {referral.status.replace('_', ' ')}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      Created {new Date(referral.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500" data-testid={`referral-id-${referral.id}`}>
                    #{referral.id.slice(-6)}
                  </span>
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2" data-testid={`referral-title-${referral.id}`}>
                  {getServiceDisplayName(referral.serviceNeeded)} - {referral.patientName}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Patient Information</p>
                    <p className="text-gray-900" data-testid={`referral-patient-${referral.id}`}>
                      {referral.patientName}
                      {referral.patientAge && <span className="text-gray-500"> (Age: {referral.patientAge})</span>}
                    </p>
                    {referral.contact && (
                      <p className="text-sm text-gray-600" data-testid={`referral-contact-${referral.id}`}>
                        {referral.contact}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Service Type</p>
                    <p className="text-gray-900" data-testid={`referral-service-${referral.id}`}>
                      {getServiceDisplayName(referral.serviceNeeded)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Last updated {new Date(referral.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {referral.notes && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-600 mb-1">Notes</p>
                    <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg" data-testid={`referral-notes-${referral.id}`}>
                      {referral.notes}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-4">
                    {referral.status === 'ASSIGNED' && (
                      <div className="flex items-center text-sm text-green-600">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                        Caretaker assigned
                      </div>
                    )}
                    {referral.status === 'IN_REVIEW' && (
                      <div className="flex items-center text-sm text-yellow-600">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2 animate-pulse"></div>
                        Under review
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-primary-600 hover:text-primary-700"
                    data-testid={`button-view-details-${referral.id}`}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Referral Modal */}
      <CreateReferralModal
        isOpen={showCreateReferral}
        onClose={() => setShowCreateReferral(false)}
      />
    </div>
  );
}
