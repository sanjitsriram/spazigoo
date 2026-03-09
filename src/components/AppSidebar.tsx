import {
  Menu,
  LayoutDashboard,
  Truck,
  Package,
  LogOut,
  Users,
  Route,
  BarChart3,
  Settings,
  Send,
  Shield,
  Search,
  MapPin,
  CheckCircle2,
  Navigation,
  DollarSign,
  ClipboardList,
} from "lucide-react";
import { LogoutConfirmDialog } from "@/components/LogoutConfirmDialog";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { AppRole } from "@/contexts/AuthContext";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

type NavItem = { title: string; url: string; icon: any };

const navByRole: Record<AppRole, { label: string; items: NavItem[] }[]> = {
  admin: [
    {
      label: "Management",
      items: [
        { title: "Dashboard", url: "/", icon: LayoutDashboard },
        { title: "Users", url: "/drivers", icon: Users },
        { title: "Analytics", url: "/analytics", icon: BarChart3 },
      ],
    },
  ],
  transport_company: [
    {
      label: "Operations",
      items: [
        { title: "Dashboard", url: "/", icon: LayoutDashboard },
        { title: "My Drivers", url: "/my-drivers", icon: Users },
        { title: "My Fleet", url: "/my-fleet", icon: Truck },
        { title: "Loads", url: "/loads", icon: ClipboardList },
        { title: "Free Space", url: "/free-space", icon: Package },
        { title: "Analytics", url: "/analytics", icon: BarChart3 },
      ],
    },
  ],
  business: [
    {
      label: "MSME Shipping",
      items: [
        { title: "Dashboard", url: "/", icon: LayoutDashboard },
        { title: "Find Space", url: "/dispatch", icon: Search },
        { title: "My Shipments", url: "/shipments", icon: Package },
        { title: "Routes", url: "/routes", icon: MapPin },
        { title: "Analytics", url: "/analytics", icon: BarChart3 },
      ],
    },
  ],
  driver: [
    {
      label: "Deliveries",
      items: [
        { title: "Dashboard", url: "/", icon: LayoutDashboard },
        { title: "My Route", url: "/routes", icon: Navigation },
        { title: "Shipments", url: "/shipments", icon: Package },
      ],
    },
  ],
};

const defaultNav = navByRole.transport_company;

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { role, user, signOut } = useAuth();

  const groups = role ? navByRole[role] : defaultNav;

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const initials = (user?.user_metadata?.full_name || user?.email || "U")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="text-muted-foreground hover:text-foreground">
            <Menu className="h-5 w-5" />
          </SidebarTrigger>
          {!collapsed && (
            <span className="text-lg font-bold font-display text-gradient-primary">Spazigo</span>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-muted-foreground/60 text-xs uppercase tracking-wider mb-1">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                    >
                      <NavLink
                        to={item.url}
                        end={item.url === "/"}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 hover:bg-secondary"
                        activeClassName="bg-primary/10 text-primary glow-primary"
                        onClick={(e) => {
                          if (collapsed) {
                            e.stopPropagation();
                          }
                        }}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/30">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
            {initials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.user_metadata?.full_name || "User"}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{role === "business" ? "MSME" : role?.replace("_", " ") || "Member"}</p>
            </div>
          )}
          {!collapsed && (
            <LogoutConfirmDialog onConfirm={handleSignOut} />
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
