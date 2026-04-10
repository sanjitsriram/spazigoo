import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Truck,
  Package,
  MapPin,
  BarChart3,
  Shield,
  Zap,
  ArrowRight,
  CheckCircle2,
  Globe,
  Users,
  Clock,
  Star,
} from "lucide-react";
import logoImg from "@/assets/spazigo-logo.png";

const features = [
  {
    icon: Truck,
    title: "Fleet Management",
    description:
      "Track and manage your entire fleet in real-time. Monitor vehicle status, maintenance schedules, and driver assignments.",
  },
  {
    icon: Package,
    title: "Load Matching",
    description:
      "AI-powered load matching connects available truck space with cargo that needs moving — reducing empty miles.",
  },
  {
    icon: MapPin,
    title: "Live Tracking",
    description:
      "Real-time GPS tracking for every shipment. Know exactly where your cargo is at all times with ePOD confirmation.",
  },
  {
    icon: BarChart3,
    title: "Smart Analytics",
    description:
      "Actionable insights on routes, costs, and performance. Make data-driven decisions to optimize operations.",
  },
  {
    icon: Shield,
    title: "Carrier Scoring",
    description:
      "Transparent reliability scores for every carrier. Choose partners you can trust based on real delivery data.",
  },
  {
    icon: Zap,
    title: "Dynamic Pricing",
    description:
      "Market-driven pricing suggestions based on supply, demand, and route analytics. Stay competitive, stay profitable.",
  },
];

const stats = [
  { value: "500+", label: "Active Carriers", icon: Users },
  { value: "10K+", label: "Loads Matched", icon: Package },
  { value: "98%", label: "On-Time Rate", icon: Clock },
  { value: "4.8★", label: "Carrier Rating", icon: Star },
];

const benefits = [
  "Reduce empty miles by up to 40%",
  "Cut admin time with automated dispatch",
  "Real-time visibility across your supply chain",
  "Transparent pricing — no hidden fees",
  "Multi-role access: admin, transport, business, driver",
  "Works on desktop & mobile",
];

const LandingPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate("/", { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
          <img src={logoImg} alt="Spazigo" className="h-8 sm:h-9" />
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="text-sm"
              onClick={() => navigate("/auth")}
            >
              Sign In
            </Button>
            <Button
              className="gradient-primary text-primary-foreground glow-primary"
              onClick={() => navigate("/auth")}
            >
              Get Started
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Globe className="h-4 w-4" />
            Smart Logistics for Southern Africa
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display leading-tight max-w-4xl mx-auto">
            Fill Every Truck.{" "}
            <span className="text-primary">Move Every Load.</span>
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Spazigo connects businesses with available truck capacity so nothing
            travels empty. Dispatch, track, and deliver — all from one platform.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              size="lg"
              className="gradient-primary text-primary-foreground glow-primary h-12 px-8 text-base"
              onClick={() => navigate("/auth")}
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-8 text-base border-border/40"
              onClick={() =>
                document
                  .getElementById("features")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              See Features
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border/30 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <s.icon className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-2xl sm:text-3xl font-bold text-foreground">
                {s.value}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold font-display">
              Everything You Need to{" "}
              <span className="text-primary">Move Freight</span>
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              From dispatch to delivery, Spazigo gives you full control over
              your logistics operations.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="group p-6 rounded-2xl bg-card border border-border/30 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 sm:py-24 bg-card/50 border-y border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-6">
              Why Businesses Choose{" "}
              <span className="text-primary">Spazigo</span>
            </h2>
            <ul className="space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span className="text-foreground">{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Transport Companies", desc: "Manage fleet, publish free space, track drivers" },
              { label: "Businesses / MSMEs", desc: "Book truck space, track shipments, compare prices" },
              { label: "Drivers", desc: "View assignments, submit ePOD, navigate routes" },
              { label: "Admins", desc: "Oversee operations, manage users, view analytics" },
            ].map((role) => (
              <div
                key={role.label}
                className="p-4 rounded-xl bg-background border border-border/30"
              >
                <div className="font-semibold text-sm mb-1">{role.label}</div>
                <div className="text-xs text-muted-foreground">
                  {role.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4">
            Ready to Optimize Your Logistics?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Join hundreds of transport companies and businesses already using
            Spazigo to move freight smarter.
          </p>
          <Button
            size="lg"
            className="gradient-primary text-primary-foreground glow-primary h-12 px-10 text-base"
            onClick={() => navigate("/auth")}
          >
            Get Started Free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={logoImg} alt="Spazigo" className="h-6" />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Spazigo. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
