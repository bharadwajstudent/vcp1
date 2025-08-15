export interface DashboardMetrics {
  todayRequests: number;
  acceptedRequests: number;
  inProgressRequests: number;
  todayEarnings: number;
}

export interface DoctorMetrics {
  totalReferrals: number;
  conversionRate: number;
  avgAssignmentTime: number;
}

export interface ActivityItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  icon: string;
  title: string;
  description: string;
  timestamp: string;
}
