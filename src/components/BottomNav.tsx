import { LayoutDashboard, Send, Package, BarChart3, User, Search, Navigation, Users, Truck } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/contexts/AuthContext";
import type { AppRole } from "@/contexts/AuthContext";

type NavItem = { title: string; url: string; icon: any };

const bottomNavByRole: Record<AppRole, NavItem[]> = {
  admin: [
    { title: "Home", url: "/", icon: LayoutDashboard },
    { title: "Users", url: "/drivers", icon: Users },
    { title: "Dispatch", url: "/dispatch", icon: Send },
    { title: "Analytics", url: "/analytics", icon: BarChart3 },
    { title: "Profile", url: "/profile", icon: User },
  ],
  transport_company: [
    { title: "Home", url: "/", icon: LayoutDashboard },
    { title: "Dispatch", url: "/dispatch", icon: Send },
    { title: "Fleet", url: "/fleet", icon: Truck },
    { title: "Analytics", url: "/analytics", icon: BarChart3 },
    { title: "Profile", url: "/profile", icon: User },
  ],
  business: [
    { title: "Home", url: "/", icon: LayoutDashboard },
    { title: "Find", url: "/dispatch", icon: Search },
    { title: "Shipments", url: "/shipments", icon: Package },
    { title: "Analytics", url: "/analytics", icon: BarChart3 },
    { title: "Profile", url: "/profile", icon: User },
  ],
  driver: [
    { title: "Home", url: "/", icon: LayoutDashboard },
    { title: "Route", url: "/routes", icon: Navigation },
    { title: "Deliveries", url: "/shipments", icon: Package },
    { title: "Profile", url: "/profile", icon: User },
  ],
};

const defaultNav = bottomNavByRole.transport_company;

export function BottomNav() {
  const { role } = useAuth();
  const navItems = role ? bottomNavByRole[role] : defaultNav;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-xl border-t border-border/40 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.url}
            end={item.url === "/"}
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-muted-foreground transition-colors"
            activeClassName="text-primary"
          >
            <item.icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{item.title}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
