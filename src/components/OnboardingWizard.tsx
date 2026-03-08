import { useState, useEffect, useCallback } from "react";
import { useAuth, AppRole } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck, Package, Users, BarChart3, Search, MapPin,
  Navigation, Shield, ClipboardList, Sparkles, CheckCircle2, ArrowRight,
  Zap, Globe, Star, TrendingUp, Bell, Eye
} from "lucide-react";

interface OnboardingStep {
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  features: { icon: any; text: string }[];
  gradient: string;
  illustration: string;
}

const stepsByRole: Record<AppRole, OnboardingStep[]> = {
  admin: [
    {
      title: "Welcome, Admin",
      subtitle: "Full Platform Control",
      description: "You have complete oversight of the entire Spazigo platform. Monitor users, analytics, and operations from a single command center.",
      icon: Shield,
      features: [
        { icon: Eye, text: "Real-time platform KPIs" },
        { icon: Users, text: "User & company management" },
        { icon: Bell, text: "System-wide notifications" },
      ],
      gradient: "from-primary/20 via-accent/10 to-transparent",
      illustration: "admin",
    },
    {
      title: "User Management",
      subtitle: "Control Access & Roles",
      description: "Create, edit, and manage all platform users. Assign roles, review companies, and maintain security across the ecosystem.",
      icon: Users,
      features: [
        { icon: Shield, text: "Role-based access control" },
        { icon: Star, text: "Company verification" },
        { icon: TrendingUp, text: "User activity tracking" },
      ],
      gradient: "from-success/20 via-success/5 to-transparent",
      illustration: "users",
    },
    {
      title: "Platform Analytics",
      subtitle: "Data-Driven Insights",
      description: "Monitor bookings, revenue, and activity across all roles. Spot trends, identify issues, and make informed decisions.",
      icon: BarChart3,
      features: [
        { icon: TrendingUp, text: "Revenue & growth metrics" },
        { icon: Globe, text: "Cross-role analytics" },
        { icon: Zap, text: "Real-time dashboards" },
      ],
      gradient: "from-info/20 via-info/5 to-transparent",
      illustration: "analytics",
    },
  ],
  transport_company: [
    {
      title: "Welcome to Spazigo",
      subtitle: "Monetize Empty Space",
      description: "Turn your unused truck capacity into revenue. Connect with MSMEs looking for affordable shipping and grow your business.",
      icon: Truck,
      features: [
        { icon: Zap, text: "Quick space publishing" },
        { icon: Globe, text: "MSME marketplace access" },
        { icon: TrendingUp, text: "Revenue optimization" },
      ],
      gradient: "from-primary/20 via-accent/10 to-transparent",
      illustration: "truck",
    },
    {
      title: "Fleet & Drivers",
      subtitle: "Manage Your Assets",
      description: "Register trucks, assign drivers, and keep your fleet organized. Track maintenance, licenses, and capacity all in one place.",
      icon: Users,
      features: [
        { icon: Truck, text: "Vehicle registration & tracking" },
        { icon: Users, text: "Driver assignment & compliance" },
        { icon: Bell, text: "Expiry & service alerts" },
      ],
      gradient: "from-success/20 via-success/5 to-transparent",
      illustration: "fleet",
    },
    {
      title: "Publish Free Space",
      subtitle: "Fill Every Trip",
      description: "When your truck has spare capacity, publish it instantly. Set routes, pricing, and capacity — MSMEs will find and book your space.",
      icon: Package,
      features: [
        { icon: MapPin, text: "Route-based listings" },
        { icon: Star, text: "Competitive pricing tools" },
        { icon: Zap, text: "Instant booking notifications" },
      ],
      gradient: "from-warning/20 via-warning/5 to-transparent",
      illustration: "space",
    },
    {
      title: "Manage Loads",
      subtitle: "Track Everything",
      description: "Create, assign, and track loads from pickup to delivery. Monitor driver progress and keep customers informed in real-time.",
      icon: ClipboardList,
      features: [
        { icon: Navigation, text: "Live delivery tracking" },
        { icon: CheckCircle2, text: "Status updates & POD" },
        { icon: BarChart3, text: "Performance analytics" },
      ],
      gradient: "from-info/20 via-info/5 to-transparent",
      illustration: "loads",
    },
  ],
  business: [
    {
      title: "Welcome, Shipper",
      subtitle: "Ship Smarter, Save More",
      description: "Find affordable truck space for your goods. Spazigo connects you with transport companies that have spare capacity on existing routes.",
      icon: Package,
      features: [
        { icon: Search, text: "Smart route matching" },
        { icon: TrendingUp, text: "Up to 40% cost savings" },
        { icon: Shield, text: "Verified carriers" },
      ],
      gradient: "from-primary/20 via-accent/10 to-transparent",
      illustration: "shipping",
    },
    {
      title: "Find Space",
      subtitle: "Smart Search & Match",
      description: "Search available truck space by pickup and delivery cities. Our smart matching even finds partial routes for maximum options.",
      icon: Search,
      features: [
        { icon: MapPin, text: "City-to-city search" },
        { icon: Zap, text: "Partial route matching" },
        { icon: Star, text: "Compare & choose carriers" },
      ],
      gradient: "from-success/20 via-success/5 to-transparent",
      illustration: "search",
    },
    {
      title: "Book & Track",
      subtitle: "End-to-End Visibility",
      description: "Book space with a few clicks, then track your shipments in real-time from pickup to delivery. Stay informed every step of the way.",
      icon: MapPin,
      features: [
        { icon: CheckCircle2, text: "One-click booking" },
        { icon: Navigation, text: "Real-time tracking" },
        { icon: Bell, text: "Status notifications" },
      ],
      gradient: "from-warning/20 via-warning/5 to-transparent",
      illustration: "tracking",
    },
    {
      title: "Rate & Review",
      subtitle: "Build Trust Together",
      description: "After delivery, rate your experience and leave reviews. Help the community find the best carriers and improve service quality.",
      icon: Sparkles,
      features: [
        { icon: Star, text: "Carrier ratings" },
        { icon: Users, text: "Community reviews" },
        { icon: TrendingUp, text: "Quality benchmarks" },
      ],
      gradient: "from-info/20 via-info/5 to-transparent",
      illustration: "review",
    },
  ],
  driver: [
    {
      title: "Welcome, Driver",
      subtitle: "Your Road Companion",
      description: "Everything you need for your deliveries — right at your fingertips. View routes, update statuses, and stay connected on the go.",
      icon: Navigation,
      features: [
        { icon: MapPin, text: "Turn-by-turn navigation" },
        { icon: Zap, text: "One-tap status updates" },
        { icon: Bell, text: "Instant notifications" },
      ],
      gradient: "from-primary/20 via-accent/10 to-transparent",
      illustration: "driver",
    },
    {
      title: "My Route",
      subtitle: "Navigate With Ease",
      description: "View your assigned route on an interactive map. See pickup and delivery points, estimated times, and optimal routes.",
      icon: MapPin,
      features: [
        { icon: Globe, text: "Interactive map view" },
        { icon: Navigation, text: "Optimized routing" },
        { icon: Eye, text: "Waypoint details" },
      ],
      gradient: "from-success/20 via-success/5 to-transparent",
      illustration: "route",
    },
    {
      title: "Shipments",
      subtitle: "Stay On Top",
      description: "Track all your assigned loads. Update pickup and delivery status with a single tap — keeping everyone in the loop.",
      icon: Package,
      features: [
        { icon: CheckCircle2, text: "Status progression" },
        { icon: ClipboardList, text: "Proof of delivery" },
        { icon: TrendingUp, text: "Delivery history" },
      ],
      gradient: "from-info/20 via-info/5 to-transparent",
      illustration: "shipments",
    },
  ],
};

const ONBOARDING_KEY = "spazigo_onboarded";

// Floating particle for background decoration
function FloatingOrb({ delay, size, className }: { delay: number; size: number; className?: string }) {
  return (
    <motion.div
      className={`absolute rounded-full bg-primary/10 blur-2xl ${className}`}
      style={{ width: size, height: size }}
      animate={{
        y: [-20, 20, -20],
        x: [-10, 10, -10],
        scale: [1, 1.1, 1],
      }}
      transition={{
        duration: 6,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

// Animated icon grid for the illustration area
function StepIllustration({ step, isActive }: { step: OnboardingStep; isActive: boolean }) {
  const Icon = step.icon;
  return (
    <motion.div
      className="relative flex items-center justify-center"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={isActive ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Outer ring */}
      <motion.div
        className="absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full border-2 border-primary/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      {/* Middle ring */}
      <motion.div
        className="absolute w-18 h-18 sm:w-24 sm:h-24 rounded-full border border-dashed border-primary/15"
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />
      {/* Icon container */}
      <motion.div
        className="relative z-10 h-12 w-12 sm:h-16 sm:w-16 rounded-2xl gradient-primary flex items-center justify-center shadow-lg glow-primary"
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary-foreground" />
      </motion.div>
      {/* Orbiting dots */}
      {step.features.map((_, i) => {
        const FeatureIcon = step.features[i].icon;
        return (
          <motion.div
            key={i}
            className="absolute h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-card border border-border/50 flex items-center justify-center shadow-sm"
            animate={{
              x: Math.cos((i * 2 * Math.PI) / step.features.length) * 46,
              y: Math.sin((i * 2 * Math.PI) / step.features.length) * 46,
            }}
            initial={{
              x: 0,
              y: 0,
              scale: 0,
            }}
            transition={{
              delay: 0.3 + i * 0.15,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <FeatureIcon className="h-3.5 w-3.5 text-primary" />
          </motion.div>
        );
      })}
    </motion.div>
  );
}

export function OnboardingWizard() {
  const { role, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (!user || !role) return;
    const key = `${ONBOARDING_KEY}_${user.id}`;
    const done = localStorage.getItem(key);
    if (!done) {
      const timer = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [user, role]);

  const steps = role ? (stepsByRole[role] || stepsByRole.business) : [];
  const current = steps[step];
  const isLast = step === steps.length - 1;
  const progress = ((step + 1) / steps.length) * 100;

  const handleFinish = useCallback(() => {
    if (!user) return;
    localStorage.setItem(`${ONBOARDING_KEY}_${user.id}`, "true");
    setOpen(false);
  }, [user]);

  const handleSkip = useCallback(() => {
    if (!user) return;
    localStorage.setItem(`${ONBOARDING_KEY}_${user.id}`, "true");
    setOpen(false);
  }, [user]);

  const goNext = () => {
    setDirection(1);
    setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const goBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 0));
  };

  if (!role || !user || !current) return null;

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
      filter: "blur(4px)",
    }),
    center: {
      x: 0,
      opacity: 1,
      filter: "blur(0px)",
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 80 : -80,
      opacity: 0,
      filter: "blur(4px)",
    }),
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleSkip(); }}>
      <DialogContent className="w-[95vw] max-w-lg p-0 overflow-hidden border-border/30 bg-background shadow-2xl gap-0 [&>button]:hidden max-h-[90vh] overflow-y-auto rounded-2xl">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <FloatingOrb delay={0} size={120} className="top-[-30px] right-[-20px]" />
          <FloatingOrb delay={2} size={80} className="bottom-[20%] left-[-20px]" />
          <FloatingOrb delay={4} size={60} className="top-[40%] right-[10%] bg-accent/10" />
        </div>

        {/* Top section with illustration */}
        <div className="relative pt-6 pb-4 px-4 sm:pt-8 sm:pb-6 sm:px-6">
          {/* Skip button */}
          <motion.button
            onClick={handleSkip}
            className="absolute top-4 right-4 z-20 text-xs font-medium text-muted-foreground hover:text-foreground bg-secondary/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-border/50 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Skip tour
          </motion.button>

          {/* Step counter pills */}
          <div className="flex items-center justify-center gap-1.5 mb-6">
            {steps.map((_, i) => (
              <motion.button
                key={i}
                onClick={() => {
                  setDirection(i > step ? 1 : -1);
                  setStep(i);
                }}
                className="relative h-1.5 rounded-full overflow-hidden transition-all duration-300"
                style={{ width: i === step ? 32 : 12 }}
                animate={{
                  backgroundColor: i <= step
                    ? "hsl(var(--primary))"
                    : "hsl(var(--muted))",
                }}
              >
                {i === step && (
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ background: "var(--gradient-primary)" }}
                    layoutId="activeStep"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Illustration */}
          <div className="flex justify-center h-28 sm:h-36 items-center">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <StepIllustration step={current} isActive />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Content section */}
        <div className="relative px-4 pb-5 space-y-4 sm:px-6 sm:pb-6 sm:space-y-5">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              {/* Title area */}
              <div className="text-center space-y-1.5">
                <DialogDescription className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {current.subtitle}
                </DialogDescription>
                <DialogTitle className="text-xl sm:text-2xl font-bold font-display text-foreground">
                  {current.title}
                </DialogTitle>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
                  {current.description}
                </p>
              </div>

              {/* Feature list */}
              <div className="space-y-2 pt-1">
                {current.features.map((feature, i) => {
                  const FeatureIcon = feature.icon;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.1, duration: 0.4 }}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-secondary/50 border border-border/30 hover:bg-secondary/80 transition-colors group"
                    >
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                        <FeatureIcon className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm font-medium text-foreground/80">{feature.text}</span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
              <span>Step {step + 1} of {steps.length}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "var(--gradient-primary)" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-1">
            {step > 0 && (
              <motion.div className="flex-1" whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  className="w-full h-11 rounded-xl border-border/50 text-sm font-medium"
                  onClick={goBack}
                >
                  Back
                </Button>
              </motion.div>
            )}
            <motion.div className={step > 0 ? "flex-[1.5]" : "flex-1"} whileTap={{ scale: 0.98 }}>
              {isLast ? (
                <Button
                  className="w-full h-11 rounded-xl gradient-primary text-primary-foreground glow-primary text-sm font-semibold"
                  onClick={handleFinish}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Let's Go!
                </Button>
              ) : (
                <Button
                  className="w-full h-11 rounded-xl gradient-primary text-primary-foreground text-sm font-semibold"
                  onClick={goNext}
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </motion.div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
