import { useState } from "react";
import { Bell, Package, Truck, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const initialNotifications = [
  { id: 1, icon: CheckCircle2, color: "text-success", title: "Shipment #4521 delivered", desc: "Amsterdam → Berlin", time: "12m ago", read: false },
  { id: 2, icon: Package, color: "text-primary", title: "Booking confirmed #B-331", desc: "Rome → Milan • 950 kg", time: "28m ago", read: false },
  { id: 3, icon: Truck, color: "text-primary", title: "Truck T-089 assigned", desc: "Paris → London route", time: "1h ago", read: true },
  { id: 4, icon: AlertTriangle, color: "text-warning", title: "Capacity alert: low space", desc: "Vienna → Prague route at 94%", time: "2h ago", read: true },
  { id: 5, icon: CheckCircle2, color: "text-success", title: "Dispatch D-003 booked", desc: "Madrid → Lisbon • 6 pallets", time: "3h ago", read: true },
];

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const markRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => n.id === id ? { ...n, read: true } : n)
    );
  };

  const handleNotificationClick = (n: typeof initialNotifications[0]) => {
    markRead(n.id);
    toast.info(n.title, { description: n.desc });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 bg-card border-border/40" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
          <h3 className="text-sm font-semibold font-display">Notifications</h3>
          {unreadCount > 0 && (
            <button className="text-xs text-primary hover:underline" onClick={markAllRead}>Mark all read</button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-3 px-4 py-3 border-b border-border/20 hover:bg-secondary/30 transition-colors cursor-pointer ${
                !n.read ? "bg-primary/5" : ""
              }`}
              onClick={() => handleNotificationClick(n)}
            >
              <n.icon className={`h-4 w-4 mt-0.5 shrink-0 ${n.color}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read ? "font-semibold" : "font-medium"}`}>{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.desc}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] text-muted-foreground whitespace-nowrap">{n.time}</span>
                {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 py-2.5 border-t border-border/30">
          <button className="text-xs text-primary hover:underline w-full text-center" onClick={() => { setOpen(false); toast.info("Opening all notifications..."); }}>
            View all notifications
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
