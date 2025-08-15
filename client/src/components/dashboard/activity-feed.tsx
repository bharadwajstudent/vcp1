import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, DollarSign, AlertCircle, User, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { Notification } from "@shared/schema";

export default function ActivityFeed() {
  const { user } = useAuth();

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'payment':
        return <DollarSign className="w-4 h-4 text-yellow-600" />;
      case 'request':
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
      case 'profile':
        return <User className="w-4 h-4 text-purple-600" />;
      case 'declined':
        return <X className="w-4 h-4 text-red-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActivityStyle = (type: string) => {
    switch (type) {
      case 'success':
        return "bg-green-100";
      case 'payment':
        return "bg-yellow-100";
      case 'request':
        return "bg-blue-100";
      case 'profile':
        return "bg-purple-100";
      case 'declined':
        return "bg-red-100";
      default:
        return "bg-gray-100";
    }
  };

  const recentNotifications = notifications.slice(0, 10);

  return (
    <Card className="lg:col-span-1 rounded-2xl shadow-sm border border-gray-100">
      <CardHeader className="px-6 py-4 border-b border-gray-100">
        <CardTitle className="text-lg font-semibold text-gray-900">
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4 max-h-96 overflow-y-auto">
        {recentNotifications.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500" data-testid="no-activity">
              No recent activity
            </p>
          </div>
        ) : (
          recentNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className="flex items-start space-x-3"
              data-testid={`activity-${notification.id}`}
            >
              <div className="flex-shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getActivityStyle(notification.type)}`}>
                  {getActivityIcon(notification.type)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900" data-testid={`activity-title-${notification.id}`}>
                  {notification.title}
                </p>
                {notification.body && (
                  <p className="text-sm text-gray-500" data-testid={`activity-description-${notification.id}`}>
                    {notification.body}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1" data-testid={`activity-time-${notification.id}`}>
                  {new Date(notification.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
