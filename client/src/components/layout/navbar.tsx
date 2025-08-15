import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, LogOut } from "lucide-react";
import { useState } from "react";
import NotificationsPanel from "@/components/notifications/notifications-panel";
import type { User as UserType } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface NavbarProps {
  user?: UserType | null;
}

export default function Navbar({ user }: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationCount] = useState(3); // This would come from real data
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { toast } = useToast();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await apiRequest('POST', '/api/logout');
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of Vitacure Partner.",
      });
      // Refresh the page to clear auth state
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Logout failed",
        description: "There was an error logging out. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getUserInitials = (user?: UserType | null) => {
    if (!user) return "U";
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getUserDisplayName = (user?: UserType | null) => {
    if (!user) return "User";
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) return user.firstName;
    if (user.email) return user.email.split('@')[0];
    return "User";
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'caretaker':
        return { text: '👩‍⚕️ Caretaker', variant: 'default' as const };
      case 'doctor':
        return { text: '👨‍⚕️ Doctor', variant: 'secondary' as const };
      default:
        return { text: '👤 User', variant: 'outline' as const };
    }
  };

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              {/* Logo */}
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg" data-testid="navbar-logo">V</span>
                </div>
                <span className="ml-2 text-xl font-semibold text-gray-900" data-testid="navbar-title">
                  Vitacure Partner
                </span>
              </div>
              
              {/* Role Badge */}
              {user?.role && (
                <div className="ml-6 hidden sm:block">
                  <Badge 
                    variant={getRoleBadge(user.role).variant}
                    className="bg-primary-100 text-primary-700"
                    data-testid="role-badge"
                  >
                    {getRoleBadge(user.role).text}
                  </Badge>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <Button
                variant="ghost"
                size="sm"
                className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-150"
                onClick={() => setShowNotifications(true)}
                data-testid="button-notifications"
              >
                <Bell className="w-6 h-6" />
                {notificationCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center notification-dot"
                    data-testid="notification-count"
                  >
                    {notificationCount}
                  </span>
                )}
              </Button>

              {/* Profile */}
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.profileImageUrl || ''} />
                  <AvatarFallback className="bg-primary text-white text-sm font-medium">
                    {getUserInitials(user)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm font-medium text-gray-700" data-testid="user-name">
                  {getUserDisplayName(user)}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Notifications Panel */}
      <NotificationsPanel 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </>
  );
}
