import { useAuth } from "@/contexts/AuthContext";
import Index from "@/pages/Index";
import AdminDashboard from "@/pages/dashboards/AdminDashboard";
import TransportDashboard from "@/pages/dashboards/TransportDashboard";
import BusinessDashboard from "@/pages/dashboards/BusinessDashboard";
import DriverDashboard from "@/pages/dashboards/DriverDashboard";

export function RoleDashboard() {
  const { role, roleLoading } = useAuth();

  if (roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  switch (role) {
    case "admin":
      return <AdminDashboard />;
    case "transport_company":
      return <TransportDashboard />;
    case "business":
      return <BusinessDashboard />;
    case "driver":
      return <DriverDashboard />;
    default:
      return <Index />;
  }
}
