import DashboardGuard from '@/components/dashboard/DashboardGuard';

// সব /dashboard পাতা login ছাড়া দেখা যাবে না
export default function DashboardLayout({ children }) {
  return <DashboardGuard>{children}</DashboardGuard>;
}
