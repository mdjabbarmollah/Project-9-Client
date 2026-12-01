import DashboardGuard from '@/components/dashboard/DashboardGuard';

export default function DashboardLayout({ children }) {
  return <DashboardGuard>{children}</DashboardGuard>;
}
