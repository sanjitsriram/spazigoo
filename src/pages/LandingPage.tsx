import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useTransform, useInView, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import {
  Truck, Package, MapPin, BarChart3, Shield, Zap, ArrowRight,
  CheckCircle2, Globe, Users, Clock, Star, ChevronDown, Sparkles,
  Route, Bell, FileCheck,
} from "lucide-react";
import logoImg from "@/assets/spazigo-logo.png";

/* ─── Animated counter hook ─── */
function useCounter(target: number, duration = 2000, inView: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, inView]);
  return count;
}

/* ─── Section wrapper with scroll reveal ─── */
function RevealSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─── Floating particle ─── */
function Particle({ size, x, y, delay, dur }: { size: number; x: string; y: string; delay: number; dur: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-primary/20"
      style={{ width: size, height: size, left: x, top: y }}
      animate={{ y: [0, -30, 0], opacity: [0.3, 0.7, 0.3], scale: [1, 1.2, 1] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

/* ─── Data ─── */
const features = [
  { icon: Truck, title: "Fleet Management", description: "Track and manage your entire fleet in real-time. Monitor vehicle health, maintenance schedules, and driver assignments from one dashboard.", gradient: "from-amber-500/20 to-orange-500/20" },
  { icon: Package, title: "AI Load Matching", description: "Our AI engine connects available truck capacity with cargo — reducing empty miles and boosting revenue per trip.", gradient: "from-emerald-500/20 to-teal-500/20" },
  { icon: MapPin, title: "Live GPS Tracking", description: "Know exactly where every shipment is. Real-time GPS tracking with electronic proof of delivery confirmation.", gradient: "from-blue-500/20 to-indigo-500/20" },
  { icon: BarChart3, title: "Smart Analytics", description: "Actionable insights on routes, costs, and carrier performance. Make data-driven decisions that impact the bottom line.", gradient: "from-violet-500/20 to-purple-500/20" },
  { icon: Shield, title: "Carrier Scoring", description: "Transparent reliability scores for every carrier based on real delivery data, reviews, and on-time performance.", gradient: "from-rose-500/20 to-pink-500/20" },
  { icon: Zap, title: "Dynamic Pricing", description: "Market-driven pricing powered by supply-demand analytics. Stay competitive and profitable on every route.", gradient: "from-yellow-500/20 to-amber-500/20" },
];

const stats = [
  { value: 500, suffix: "+", label: "Active Carriers", icon: Users },
  { value: 10, suffix: "K+", label: "Loads Matched", icon: Package },
  { value: 98, suffix: "%", label: "On-Time Rate", icon: Clock },
  { value: 4.8, suffix: "★", label: "Carrier Rating", icon: Star, decimal: true },
];

const benefits = [
  { text: "Reduce empty miles by up to 40%", icon: Route },
  { text: "Cut admin time with automated dispatch", icon: Zap },
  { text: "Real-time visibility across your supply chain", icon: MapPin },
  { text: "Transparent pricing — no hidden fees", icon: Shield },
  { text: "Smart notifications & alerts", icon: Bell },
  { text: "Electronic proof of delivery (ePOD)", icon: FileCheck },
];

const roles = [
  { label: "Transport Companies", desc: "Manage fleet, publish free space, track drivers in real time", color: "border-amber-500/30 bg-amber-500/5" },
  { label: "Businesses / MSMEs", desc: "Book truck space, track shipments, compare competitive prices", color: "border-emerald-500/30 bg-emerald-500/5" },
  { label: "Drivers", desc: "View assignments, submit ePOD, navigate optimized routes", color: "border-blue-500/30 bg-blue-500/5" },
  { label: "Admins", desc: "Oversee operations, manage users, view advanced analytics", color: "border-violet-500/30 bg-violet-500/5" },
];

const workflow = [
  { step: "01", title: "Sign Up", desc: "Create your account in seconds with Google or email" },
  { step: "02", title: "List or Search", desc: "Publish free truck space or find available capacity" },
  { step: "03", title: "Match & Book", desc: "AI matches loads with trucks. Confirm with one tap" },
  { step: "04", title: "Track & Deliver", desc: "Live GPS tracking + ePOD for every shipment" },
];

/* ─── Component ─── */
const LandingPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const navBg = useTransform(scrollYProgress, [0, 0.05], [0, 1]);
  const [navSolid, setNavSolid] = useState(false);

  useEffect(() => {
    const unsub = navBg.on("change", (v) => setNavSolid(v > 0.5));
    return unsub;
  }, [navBg]);

  useEffect(() => {
    if (!loading && user) navigate("/", { replace: true });
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.img
          src={logoImg}
          alt="Spazigo"
          className="h-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1, 0.95] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* ─── Particles ─── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <Particle size={6} x="10%" y="20%" delay={0} dur={6} />
        <Particle size={4} x="85%" y="15%" delay={1} dur={8} />
        <Particle size={8} x="70%" y="60%" delay={2} dur={7} />
        <Particle size={5} x="20%" y="70%" delay={0.5} dur={9} />
        <Particle size={3} x="50%" y="40%" delay={1.5} dur={5} />
        <Particle size={7} x="90%" y="80%" delay={3} dur={6} />
        <Particle size={4} x="35%" y="90%" delay={2.5} dur={8} />
      </div>

      {/* ─── Navbar ─── */}
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${navSolid ? "bg-background/90 backdrop-blur-xl border-b border-border/40 shadow-sm" : "bg-transparent"}`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16 sm:h-18">
          <motion.img
            src={logoImg}
            alt="Spazigo"
            className="h-8 sm:h-9"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          />
          <motion.div
            className="flex items-center gap-2 sm:gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Button variant="ghost" className="text-sm hidden sm:inline-flex" onClick={() => navigate("/auth")}>
              Sign In
            </Button>
            <Button
              className="gradient-primary text-primary-foreground glow-primary group"
              onClick={() => navigate("/auth")}
            >
              Get Started
              <ArrowRight className="ml-1.5 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </motion.div>
        </div>
      </motion.nav>

      {/* ─── Hero ─── */}
      <section ref={heroRef} className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute -top-1/4 -left-1/4 w-[600px] h-[600px] rounded-full bg-primary/8 blur-[120px]"
            animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-1/4 -right-1/4 w-[500px] h-[500px] rounded-full bg-primary/6 blur-[100px]"
            animate={{ x: [0, -40, 0], y: [0, -30, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 backdrop-blur-sm"
          >
            <Sparkles className="h-4 w-4" />
            Smart Logistics for Southern Africa
          </motion.div>

          {/* Heading */}
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-display leading-[1.1] tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            Fill Every Truck.
            <br />
            <span className="bg-gradient-to-r from-primary via-primary to-amber-500 bg-clip-text text-transparent">
              Move Every Load.
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            Spazigo connects businesses with available truck capacity so nothing
            travels empty. Dispatch, track, and deliver — all from one platform.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <Button
              size="lg"
              className="gradient-primary text-primary-foreground glow-primary h-13 px-8 text-base group relative overflow-hidden"
              onClick={() => navigate("/auth")}
            >
              <span className="relative z-10 flex items-center">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-13 px-8 text-base border-border/40 backdrop-blur-sm hover:bg-primary/5"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              Explore Features
            </Button>
          </motion.div>

          {/* Trusted by */}
          <motion.p
            className="mt-12 text-xs text-muted-foreground/60 uppercase tracking-widest"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 1 }}
          >
            Trusted by logistics teams across South Africa
          </motion.p>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-6 w-6 text-muted-foreground/40" />
        </motion.div>
      </section>

      {/* ─── Stats ─── */}
      <RevealSection className="relative border-y border-border/20 bg-gradient-to-b from-card/60 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <StatCard key={s.label} stat={s} index={i} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* ─── Features ─── */}
      <section id="features" className="py-20 sm:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center mb-16">
            <motion.span className="inline-block text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Platform Features
            </motion.span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Move Freight
              </span>
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-lg">
              From dispatch to delivery, Spazigo gives you full control over your logistics operations.
            </p>
          </RevealSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FeatureCard key={f.title} feature={f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <RevealSection className="py-20 sm:py-32 bg-gradient-to-b from-card/40 via-card/60 to-background border-y border-border/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
              Four Simple Steps
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Connecting line */}
            <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            {workflow.map((w, i) => (
              <WorkflowStep key={w.step} step={w} index={i} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* ─── Benefits + Roles ─── */}
      <section className="py-20 sm:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-16 items-start">
          <RevealSection>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Why Spazigo
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-8">
              Built for the Way{" "}
              <span className="bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Africa Moves
              </span>
            </h2>
            <ul className="space-y-5">
              {benefits.map((b, i) => (
                <BenefitItem key={b.text} benefit={b} index={i} />
              ))}
            </ul>
          </RevealSection>

          <RevealSection delay={0.2}>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Built for Everyone
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold font-display mb-6">
              One Platform, Four Roles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {roles.map((role, i) => (
                <RoleCard key={role.label} role={role} index={i} />
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <RevealSection className="py-20 sm:py-32 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/5 blur-[150px]"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display mb-5">
              Ready to Optimize{" "}
              <span className="bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Your Logistics?
              </span>
            </h2>
            <p className="text-muted-foreground mb-10 max-w-lg mx-auto text-lg">
              Join hundreds of transport companies and businesses already using
              Spazigo to move freight smarter.
            </p>
            <Button
              size="lg"
              className="gradient-primary text-primary-foreground glow-primary h-14 px-12 text-lg group"
              onClick={() => navigate("/auth")}
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">
              No credit card required · Free to start
            </p>
          </motion.div>
        </div>
      </RevealSection>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border/20 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={logoImg} alt="Spazigo" className="h-6 opacity-60" />
          <p className="text-sm text-muted-foreground/60">
            © {new Date().getFullYear()} Spazigo. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

/* ─── Sub-components ─── */

function StatCard({ stat, index }: { stat: typeof stats[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const count = useCounter(stat.decimal ? Math.floor(stat.value) : stat.value, 1800, isInView);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="text-center group"
    >
      <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 mb-3 group-hover:bg-primary/20 transition-colors">
        <stat.icon className="h-5 w-5 text-primary" />
      </div>
      <div className="text-3xl sm:text-4xl font-bold text-foreground tabular-nums">
        {stat.decimal ? `${count}.8` : count}{stat.suffix}
      </div>
      <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
    </motion.div>
  );
}

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      className="group relative p-6 sm:p-7 rounded-2xl bg-card/80 border border-border/30 hover:border-primary/30 backdrop-blur-sm overflow-hidden transition-shadow hover:shadow-xl hover:shadow-primary/5"
    >
      {/* Gradient glow on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="relative z-10">
        <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/15 transition-colors">
          <feature.icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
      </div>
    </motion.div>
  );
}

function WorkflowStep({ step, index }: { step: typeof workflow[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="text-center relative"
    >
      <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 mb-4 relative z-10">
        <span className="text-xl font-bold text-primary">{step.step}</span>
      </div>
      <h3 className="font-semibold text-lg mb-1">{step.title}</h3>
      <p className="text-sm text-muted-foreground">{step.desc}</p>
    </motion.div>
  );
}

function BenefitItem({ benefit, index }: { benefit: typeof benefits[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-30px" });

  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, x: -20 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-start gap-4 group"
    >
      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
        <benefit.icon className="h-4 w-4 text-primary" />
      </div>
      <span className="text-foreground pt-1.5">{benefit.text}</span>
    </motion.li>
  );
}

function RoleCard({ role, index }: { role: typeof roles[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-30px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className={`p-5 rounded-xl border backdrop-blur-sm ${role.color}`}
    >
      <div className="font-semibold text-sm mb-1.5">{role.label}</div>
      <div className="text-xs text-muted-foreground leading-relaxed">{role.desc}</div>
    </motion.div>
  );
}

export default LandingPage;
