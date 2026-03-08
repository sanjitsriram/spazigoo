import { useState, useEffect } from "react";
import { useAuth, AppRole } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Truck, Package, Users, BarChart3, Search, MapPin,
  Navigation, Shield, ClipboardList, Sparkles, CheckCircle2, ArrowRight
} from "lucide-react";

interface OnboardingStep {
  title: string;
  description: string;
  icon: any;
  tip: string;
}

const stepsByRole: Record<AppRole, OnboardingStep[]> = {
  admin: [
    { title: "Welcome, Admin!", description: "You have full platform oversight. Let's get you oriented.", icon: Shield, tip: "Your dashboard shows real-time platform KPIs." },
    { title: "User Management", description: "View, create, and manage all users and companies on the platform.", icon: Users, tip: "Use the Users page to assign roles and manage access." },
    { title: "Platform Analytics", description: "Monitor bookings, revenue, and activity across all roles.", icon: BarChart3, tip: "Check Analytics regularly to spot trends and issues." },
  ],
  transport_company: [
    { title: "Welcome to Spazigo!", description: "Monetize your empty truck space. Here's how to get started.", icon: Truck, tip: "Start by adding your trucks and drivers." },
    { title: "Fleet & Drivers", description: "Register your trucks and assign drivers to manage your fleet.", icon: Users, tip: "Go to My Fleet → Add Truck, then My Drivers → Add Driver." },
    { title: "Publish Free Space", description: "When your truck has spare capacity, publish it for MSMEs to book.", icon: Package, tip: "Go to Free Space → Add Listing to publish available capacity." },
    { title: "Manage Loads", description: "Track and manage load assignments, pickups, and deliveries.", icon: ClipboardList, tip: "The Loads page lets you create and track all your shipments." },
  ],
  business: [
    { title: "Welcome, Shipper!", description: "Find affordable truck space for your goods. Let's show you around.", icon: Package, tip: "Spazigo connects you with transport companies that have spare capacity." },
    { title: "Find Space", description: "Search available truck space by pickup and delivery cities.", icon: Search, tip: "Use the Find Space page — try partial route matching for more options!" },
    { title: "Book & Track", description: "Book space, track your shipments, and manage your logistics.", icon: MapPin, tip: "After booking, track progress in the My Shipments tab." },
    { title: "Rate & Review", description: "Leave reviews for carriers to help the community.", icon: Sparkles, tip: "After delivery, rate your experience to help other shippers." },
  ],
  driver: [
    { title: "Welcome, Driver!", description: "Your deliveries are managed right here. Let's get you set up.", icon: Navigation, tip: "Your dashboard shows today's tasks at a glance." },
    { title: "My Route", description: "View your assigned route and navigation details.", icon: MapPin, tip: "The My Route page shows your current delivery route on a map." },
    { title: "Shipments", description: "Track your assigned loads and update delivery status.", icon: Package, tip: "Update shipment status as you pick up and deliver goods." },
  ],
};

const ONBOARDING_KEY = "spazigo_onboarded";

export function OnboardingWizard() {
  const { role, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!user || !role) return;
    const key = `${ONBOARDING_KEY}_${user.id}`;
    const done = localStorage.getItem(key);
    if (!done) {
      const timer = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [user, role]);

  if (!role || !user) return null;

  const steps = stepsByRole[role] || stepsByRole.business;
  const current = steps[step];
  const isLast = step === steps.length - 1;
  const progress = ((step + 1) / steps.length) * 100;

  const handleFinish = () => {
    localStorage.setItem(`${ONBOARDING_KEY}_${user.id}`, "true");
    setOpen(false);
  };

  const handleSkip = () => {
    localStorage.setItem(`${ONBOARDING_KEY}_${user.id}`, "true");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleSkip(); }}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-border/50 bg-background">
        {/* Header gradient */}
        <div className="gradient-primary p-6 pb-8 text-center relative">
          <div className="absolute top-3 right-3">
            <button onClick={handleSkip} className="text-xs text-primary-foreground/70 hover:text-primary-foreground transition-colors">
              Skip tour
            </button>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-3">
            <current.icon className="h-7 w-7 text-primary-foreground" />
          </div>
          <DialogTitle className="text-xl font-bold font-display text-primary-foreground">
            {current.title}
          </DialogTitle>
          <DialogDescription className="text-primary-foreground/80 text-sm mt-1">
            {current.description}
          </DialogDescription>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Tip card */}
          <div className="flex gap-3 p-3 rounded-xl bg-accent/10 border border-accent/20">
            <Sparkles className="h-5 w-5 text-accent shrink-0 mt-0.5" />
            <p className="text-sm text-foreground/80">{current.tip}</p>
          </div>

          {/* Step indicators */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Step {step + 1} of {steps.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="outline" className="flex-1" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {isLast ? (
              <Button className="flex-1 gradient-primary text-primary-foreground glow-primary" onClick={handleFinish}>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Get Started!
              </Button>
            ) : (
              <Button className="flex-1 gradient-primary text-primary-foreground" onClick={() => setStep(step + 1)}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
