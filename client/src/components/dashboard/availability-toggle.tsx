import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { CaretakerProfile } from "@shared/schema";

export default function AvailabilityToggle() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile } = useQuery<CaretakerProfile>({
    queryKey: ["/api/caretaker/profile"],
    enabled: !!user && user.role === 'caretaker',
  });

  const toggleAvailabilityMutation = useMutation({
    mutationFn: async (availability: boolean) => {
      await apiRequest("PATCH", "/api/caretaker/toggle-availability", { availability });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/caretaker/profile"] });
      toast({
        title: "Availability Updated",
        description: `You are now ${profile?.availability ? 'unavailable' : 'available'} for requests`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update availability",
        variant: "destructive",
      });
    },
  });

  const handleToggle = (checked: boolean) => {
    toggleAvailabilityMutation.mutate(checked);
  };

  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) return user.firstName;
    if (user?.email) return user.email.split('@')[0];
    return "User";
  };

  return (
    <Card className="rounded-2xl shadow-sm border border-gray-100">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900" data-testid="welcome-message">
              Welcome back, {getUserDisplayName()}!
            </h1>
            <p className="text-gray-600 mt-1" data-testid="welcome-subtitle">
              Manage your availability and view incoming requests
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div 
                className="text-sm font-medium text-gray-900" 
                data-testid="availability-status"
              >
                {profile?.availability ? 'Available' : 'Unavailable'}
              </div>
              <div className="text-xs text-gray-500" data-testid="availability-time">
                {profile?.availability ? 'Ready for requests' : 'Not accepting requests'}
              </div>
            </div>
            <Switch
              checked={profile?.availability || false}
              onCheckedChange={handleToggle}
              disabled={toggleAvailabilityMutation.isPending}
              className="data-[state=checked]:bg-primary"
              data-testid="availability-toggle"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
