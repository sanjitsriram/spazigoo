import { useState, useEffect, useCallback } from "react";
import { useAuth, AppRole } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck, Package, Users, BarChart3, Search, MapPin,
  Navigation, Shield, ClipboardList, Sparkles, CheckCircle2, ArrowRight,
  Zap, Star, TrendingUp, Bell, Eye
} from "lucide-react";

interface OnboardingStep {
  title: string;
  tag: string;
  description: string;
  icon: any;
  highlights: { icon: any; label: string }[];
}

const stepsByRole: Record<AppRole, OnboardingStep[]> = {
  admin: [
    {
      title: "Welcome, Admin",
      tag: "Platform Control",
      description: "Monitor users, analytics, and operations from one command center.",
      icon: Shield,
      highlights: [
        { icon: Eye, label: "Live KPIs" },
        { icon: Users, label: "User management" },
        { icon: Bell, label: "Notifications" },
      ],
    },
    {
      title: "User Management",
      tag: "Access & Roles",
      description: "Create, edit, and manage all users. Assign roles and review companies.",
      icon: Users,
      highlights: [
        { icon: Shield, label: "Role-based access" },
        { icon: Star, label: "Company verification" },
        { icon: TrendingUp, label: "Activity tracking" },
      ],
    },
    {
      title: "Platform Analytics",
      tag: "Data Insights",
      description: "Track bookings, revenue, and activity. Spot trends and take action.",
      icon: BarChart3,
      highlights: [
        { icon: TrendingUp, label: "Revenue metrics" },
        { icon: Zap, label: "Real-time data" },
        { icon: BarChart3, label: "Cross-role views" },
      ],
    },
  ],
  transport_company: [
    {
      title: "Welcome to Spazigo",
      tag: "Monetize Space",
      description: "Turn unused truck capacity into revenue. Connect with MSMEs looking for affordable shipping.",
      icon: Truck,
      highlights: [
        { icon: Zap, label: "Quick publishing" },
        { icon: Star, label: "MSME marketplace" },
        { icon: TrendingUp, label: "Revenue tools" },
      ],
    },
    {
      title: "Fleet & Drivers",
      tag: "Asset Management",
      description: "Register trucks, assign drivers, and track maintenance and compliance.",
      icon: Users,
      highlights: [
        { icon: Truck, label: "Vehicle tracking" },
        { icon: Users, label: "Driver assignment" },
        { icon: Bell, label: "Expiry alerts" },
      ],
    },
    {
      title: "Publish Free Space",
      tag: "Fill Every Trip",
      description: "Publish spare capacity with routes and pricing. MSMEs book your space instantly.",
      icon: Package,
      highlights: [
        { icon: MapPin, label: "Route listings" },
        { icon: Star, label: "Smart pricing" },
        { icon: Zap, label: "Instant bookings" },
      ],
    },
    {
      title: "Manage Loads",
      tag: "Track Everything",
      description: "Create, assign, and track loads from pickup to delivery in real-time.",
      icon: ClipboardList,
      highlights: [
        { icon: Navigation, label: "Live tracking" },
        { icon: CheckCircle2, label: "Status & POD" },
        { icon: BarChart3, label: "Analytics" },
      ],
    },
  ],
  business: [
    {
      title: "Welcome, Shipper",
      tag: "Ship Smarter",
      description: "Find affordable truck space. We connect you with carriers who have spare capacity.",
      icon: Package,
      highlights: [
        { icon: Search, label: "Smart matching" },
        { icon: TrendingUp, label: "Save up to 40%" },
        { icon: Shield, label: "Verified carriers" },
      ],
    },
    {
      title: "Find Space",
      tag: "Search & Match",
      description: "Search by pickup and delivery cities. Partial route matching finds more options.",
      icon: Search,
      highlights: [
        { icon: MapPin, label: "City search" },
        { icon: Zap, label: "Partial routes" },
        { icon: Star, label: "Compare carriers" },
      ],
    },
    {
      title: "Book & Track",
      tag: "Full Visibility",
      description: "Book with a few clicks. Track shipments in real-time from pickup to delivery.",
      icon: MapPin,
      highlights: [
        { icon: CheckCircle2, label: "One-click book" },
        { icon: Navigation, label: "Live tracking" },
        { icon: Bell, label: "Status alerts" },
      ],
    },
    {
      title: "Rate & Review",
      tag: "Build Trust",
      description: "Rate carriers after delivery. Help the community find the best service.",
      icon: Sparkles,
      highlights: [
        { icon: Star, label: "Carrier ratings" },
        { icon: Users, label: "Reviews" },
        { icon: TrendingUp, label: "Quality scores" },
      ],
    },
  ],
  driver: [
    {
      title: "Welcome, Driver",
      tag: "Road Companion",
      description: "Everything you need for deliveries — routes, updates, and notifications at your fingertips.",
      icon: Navigation,
      highlights: [
        { icon: MapPin, label: "Navigation" },
        { icon: Zap, label: "Quick updates" },
        { icon: Bell, label: "Notifications" },
      ],
    },
    {
      title: "My Route",
      tag: "Navigate Easy",
      description: "View your assigned route on an interactive map with pickup and delivery details.",
      icon: MapPin,
      highlights: [
        { icon: Navigation, label: "Optimized route" },
        { icon: Eye, label: "Map view" },
        { icon: MapPin, label: "Waypoints" },
      ],
    },
    {
      title: "Shipments",
      tag: "Stay On Top",
      description: "Track assigned loads and update status with a single tap to keep everyone informed.",
      icon: Package,
      highlights: [
        { icon: CheckCircle2, label: "Status flow" },
        { icon: ClipboardList, label: "Proof of delivery" },
        { icon: TrendingUp, label: "History" },
      ],
    },
  ],
};

const ONBOARDING_KEY = "spazigo_onboarded";

export function OnboardingWizard() {
  const { role, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  useEffect(() => {
    if (!user || !role) return;
    const done = localStorage.getItem(`${ONBOARDING_KEY}_${user.id}`);
    if (!done) {
      const t = setTimeout(() => setOpen(true), 500);
      return () => clearTimeout(t);
    }
  }, [user, role]);

  const markDone = useCallback(() => {
    if (!user) return;
    localStorage.setItem(`${ONBOARDING_KEY}_${user.id}`, "true");
    setOpen(false);
  }, [user]);

  if (!role || !user) return null;

  const steps = stepsByRole[role] || stepsByRole.business;
  const current = steps[step];
  const isLast = step === steps.length - 1;
  if (!current) return null;

  const Icon = current.icon;

  const goTo = (i: number) => {
    setDir(i > step ? 1 : -1);
    setStep(i);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) markDone(); }}>
      <DialogContent className="w-[92vw] max-w-[380px] p-0 overflow-hidden border-border/40 bg-card shadow-xl gap-0 rounded-2xl [&>button]:hidden">

        {/* Compact header */}
        <div className="px-5 pt-5 pb-3 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              key={step}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-sm glow-primary shrink-0"
            >
              <Icon className="h-5 w-5 text-primary-foreground" />
            </motion.div>
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">{current.tag}</span>
              <DialogTitle className="text-base font-bold font-display text-foreground leading-tight">
                {current.title}
              </DialogTitle>
            </div>
          </div>
          <button
            onClick={markDone}
            className="text-[11px] font-medium text-muted-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-secondary/80 transition-colors shrink-0"
          >
            Skip
          </button>
        </div>

        {/* Content */}
        <div className="px-5 pb-5">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
              className="space-y-3"
            >
              <DialogDescription className="text-[13px] text-muted-foreground leading-relaxed">
                {current.description}
              </DialogDescription>

              {/* Highlight chips */}
              <div className="flex flex-wrap gap-1.5">
                {current.highlights.map((h, i) => {
                  const HIcon = h.icon;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.06 }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-secondary/60 border border-border/30 text-[12px] font-medium text-foreground/70"
                    >
                      <HIcon className="h-3 w-3 text-primary" />
                      {h.label}
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Step dots + progress */}
          <div className="flex items-center justify-between mt-4 mb-3">
            <div className="flex gap-1">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step
                      ? "w-5 bg-primary"
                      : i < step
                        ? "w-1.5 bg-primary/40"
                        : "w-1.5 bg-muted-foreground/20"
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-muted-foreground font-medium">
              {step + 1}/{steps.length}
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {step > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-3 text-xs font-medium"
                onClick={() => goTo(step - 1)}
              >
                Back
              </Button>
            )}
            <Button
              size="sm"
              className={`h-9 flex-1 text-xs font-semibold rounded-lg ${
                isLast
                  ? "gradient-primary text-primary-foreground glow-primary"
                  : "gradient-primary text-primary-foreground"
              }`}
              onClick={isLast ? markDone : () => goTo(step + 1)}
            >
              {isLast ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  Get Started
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
