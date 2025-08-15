import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  ClipboardList, 
  Clock, 
  DollarSign, 
  User, 
  FileText,
  Megaphone,
  BarChart3 
} from "lucide-react";

interface SidebarProps {
  userRole?: string;
}

const caretakerNavItems = [
  { href: "/caretaker/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/caretaker/requests", label: "Requests", icon: ClipboardList },
  { href: "/caretaker/history", label: "History", icon: Clock },
  { href: "/caretaker/payments", label: "Payments", icon: DollarSign },
  { href: "/caretaker/profile", label: "Profile", icon: User },
];

const doctorNavItems = [
  { href: "/doctor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/doctor/referrals", label: "Referrals", icon: FileText },
  { href: "/doctor/marketing", label: "Marketing", icon: Megaphone },
  { href: "/doctor/profile", label: "Profile", icon: User },
];

const adminNavItems = [
  { href: "/admin/overview", label: "Overview", icon: BarChart3 },
];

export default function Sidebar({ userRole }: SidebarProps) {
  const [location] = useLocation();

  const getNavItems = () => {
    switch (userRole) {
      case 'caretaker':
        return caretakerNavItems;
      case 'doctor':
        return doctorNavItems;
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-64 bg-white border-r border-gray-200 pt-5 pb-4">
        <div className="flex-1 flex flex-col min-h-0">
          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href === "/caretaker/dashboard" && location === "/" && userRole === 'caretaker') || (item.href === "/doctor/dashboard" && location === "/" && userRole === 'doctor');
              const Icon = item.icon;
              
              return (
                <Link key={item.href} href={item.href}>
                  <a
                    className={cn(
                      "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150",
                      isActive
                        ? "bg-primary-50 text-primary-700 border-r-4 border-primary"
                        : "text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                    )}
                    data-testid={`link-${item.label.toLowerCase()}`}
                  >
                    <Icon
                      className={cn(
                        "mr-3 h-5 w-5",
                        isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-500"
                      )}
                    />
                    {item.label}
                  </a>
                </Link>
              );
            })}
            
            {/* Admin link for all users */}
            <Link href="/admin/overview">
              <a
                className={cn(
                  "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150",
                  location === "/admin/overview"
                    ? "bg-primary-50 text-primary-700 border-r-4 border-primary"
                    : "text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                )}
                data-testid="link-admin"
              >
                <BarChart3
                  className={cn(
                    "mr-3 h-5 w-5",
                    location === "/admin/overview" ? "text-primary" : "text-gray-400 group-hover:text-gray-500"
                  )}
                />
                Admin
              </a>
            </Link>
          </nav>
        </div>
      </div>
    </aside>
  );
}
