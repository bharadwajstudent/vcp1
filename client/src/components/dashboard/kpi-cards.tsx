import { Card, CardContent } from "@/components/ui/card";
import { ClipboardList, CheckCircle, Zap, DollarSign } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { DashboardMetrics, DoctorMetrics } from "@/lib/types";

export default function KPICards() {
  const { user } = useAuth();

  const { data: caretakerMetrics } = useQuery<DashboardMetrics>({
    queryKey: ["/api/caretaker/metrics"],
    enabled: !!user && user.role === 'caretaker',
  });

  const { data: doctorMetrics } = useQuery<DoctorMetrics>({
    queryKey: ["/api/doctor/metrics"],
    enabled: !!user && user.role === 'doctor',
  });

  const caretakerKPIs = [
    {
      title: "Today's Requests",
      value: caretakerMetrics?.todayRequests || 0,
      icon: ClipboardList,
      color: "bg-primary-100 text-primary-600",
    },
    {
      title: "Accepted",
      value: caretakerMetrics?.acceptedRequests || 0,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "In Progress",
      value: caretakerMetrics?.inProgressRequests || 0,
      icon: Zap,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Today's Earnings",
      value: `$${caretakerMetrics?.todayEarnings || 0}`,
      icon: DollarSign,
      color: "bg-yellow-100 text-yellow-600",
    },
  ];

  const doctorKPIs = [
    {
      title: "Total Referrals",
      value: doctorMetrics?.totalReferrals || 0,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Conversion Rate",
      value: `${doctorMetrics?.conversionRate || 0}%`,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Avg Assignment Time",
      value: `${doctorMetrics?.avgAssignmentTime || 0}h`,
      icon: Zap,
      color: "bg-yellow-100 text-yellow-600",
    },
  ];

  const kpis = user?.role === 'caretaker' ? caretakerKPIs : doctorKPIs;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <Card key={index} className="rounded-2xl shadow-sm border border-gray-100">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600" data-testid={`kpi-title-${index}`}>
                    {kpi.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900" data-testid={`kpi-value-${index}`}>
                    {kpi.value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
