import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  Building2, Package, Mail, Lock, User, MapPin, Phone, Globe,
  ChevronRight, ChevronLeft, Check, Loader2, Eye, EyeOff,
} from "lucide-react";

interface AddUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const steps = [
  { title: "Account Type", desc: "Choose the type of account" },
  { title: "Company Details", desc: "Basic company information" },
  { title: "Login Credentials", desc: "Email and password for login" },
  { title: "Review & Create", desc: "Confirm details" },
];

export function AddUserModal({ open, onOpenChange, onSuccess }: AddUserModalProps) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [role, setRole] = useState<"transport_company" | "business" | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const resetForm = () => {
    setStep(0);
    setRole(null);
    setCompanyName("");
    setContactPerson("");
    setPhone("");
    setAddress("");
    setCountry("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
  };

  const canProceed = () => {
    switch (step) {
      case 0: return !!role;
      case 1: return companyName.trim().length > 0;
      case 2: return email.trim().length > 0 && password.length >= 6;
      case 3: return true;
      default: return false;
    }
  };

  const handleCreate = async () => {
    if (!role || !email || !password || !companyName) return;
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const res = await supabase.functions.invoke("admin-create-user", {
        body: {
          email,
          password,
          fullName: contactPerson,
          role,
          phone,
          companyName,
          address,
          country,
        },
      });

      if (res.error) throw new Error(res.error.message || "Failed to create user");
      if (res.data?.error) throw new Error(res.data.error);

      toast.success(`✅ ${companyName} created successfully!`, {
        description: `Login: ${email}`,
      });
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      toast.error("Failed to create user", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden bg-background border-border/30">
        {/* Stepper Header */}
        <div className="p-5 pb-4 border-b border-border/20">
          <DialogHeader>
            <DialogTitle className="text-base">{steps[step].title}</DialogTitle>
            <DialogDescription className="text-xs">{steps[step].desc}</DialogDescription>
          </DialogHeader>

          {/* Step Indicator */}
          <div className="flex items-center gap-1.5 mt-4">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-1.5 flex-1">
                <div className={`h-1.5 flex-1 rounded-full transition-all ${
                  i < step ? "bg-accent" : i === step ? "bg-primary" : "bg-secondary/50"
                }`} />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-1.5">
            {steps.map((s, i) => (
              <span key={i} className={`text-[9px] ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>
                {i + 1}
              </span>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-5 min-h-[260px]" style={{ scrollbarWidth: 'none' }}>
          {/* Step 0: Account Type */}
          {step === 0 && (
            <div className="space-y-3 animate-fade-in">
              <p className="text-xs text-muted-foreground mb-4">Select the type of account to create:</p>
              {([
                { value: "transport_company" as const, label: "Transport / Logistics Company", icon: Building2, desc: "Fleet operators with trucks and drivers that provide transportation services", features: ["Manage fleet & drivers", "Accept bookings", "Track shipments"] },
                { value: "business" as const, label: "Small Business", icon: Package, desc: "Businesses that need to ship goods using the platform", features: ["Book shipments", "Track deliveries", "Compare carriers"] },
              ]).map(({ value, label, icon: Icon, desc, features }) => (
                <div
                  key={value}
                  onClick={() => setRole(value)}
                  className={`glass rounded-xl p-4 cursor-pointer transition-all border-2 ${
                    role === value
                      ? "border-primary bg-primary/5"
                      : "border-transparent hover:border-border/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-xl shrink-0 ${role === value ? "bg-primary/20" : "bg-secondary/50"}`}>
                      <Icon className={`h-5 w-5 ${role === value ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold">{label}</h3>
                        {role === value && (
                          <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="h-3 w-3 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {features.map(f => (
                          <span key={f} className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground">{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step 1: Company Details */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Company / Business Name *
                </Label>
                <Input
                  placeholder={role === "transport_company" ? "e.g. EuroTrans GmbH" : "e.g. QuickShip Ltd"}
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  className="bg-secondary/30 border-border/30"
                />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  Contact Person
                </Label>
                <Input
                  placeholder="e.g. John Smith"
                  value={contactPerson}
                  onChange={e => setContactPerson(e.target.value)}
                  className="bg-secondary/30 border-border/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    Phone
                  </Label>
                  <Input
                    placeholder="+49 30 12345"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="bg-secondary/30 border-border/30"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                    Country
                  </Label>
                  <Input
                    placeholder="e.g. Germany"
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="bg-secondary/30 border-border/30"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  Address
                </Label>
                <Input
                  placeholder="Street, City"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="bg-secondary/30 border-border/30"
                />
              </div>
            </div>
          )}

          {/* Step 2: Login Credentials */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="glass rounded-xl p-3 mb-4">
                <p className="text-[10px] text-muted-foreground">
                  These credentials will be used by <span className="font-bold text-foreground">{companyName || "the company"}</span> to log into the platform.
                </p>
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  Email Address *
                </Label>
                <Input
                  type="email"
                  placeholder="company@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="bg-secondary/30 border-border/30"
                />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  Password *
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="bg-secondary/30 border-border/30 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {password.length > 0 && password.length < 6 && (
                  <p className="text-[10px] text-destructive mt-1">Password must be at least 6 characters</p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="glass rounded-xl p-4">
                <h4 className="text-xs font-semibold mb-3">Account Summary</h4>
                <div className="space-y-2.5 text-xs">
                  {[
                    { label: "Account Type", value: role === "transport_company" ? "Transport / Logistics" : "Small Business", icon: role === "transport_company" ? Building2 : Package },
                    { label: "Company Name", value: companyName, icon: Building2 },
                    ...(contactPerson ? [{ label: "Contact Person", value: contactPerson, icon: User }] : []),
                    ...(phone ? [{ label: "Phone", value: phone, icon: Phone }] : []),
                    ...(country ? [{ label: "Country", value: country, icon: Globe }] : []),
                    ...(address ? [{ label: "Address", value: address, icon: MapPin }] : []),
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <Icon className="h-3 w-3" /> {label}
                      </span>
                      <span className="font-medium text-right max-w-[55%] truncate">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass rounded-xl p-4">
                <h4 className="text-xs font-semibold mb-3 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-primary" /> Login Credentials
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-mono font-medium text-primary">{email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Password</span>
                    <span className="font-mono text-muted-foreground">••••••••</span>
                  </div>
                </div>
              </div>

              <div className="bg-accent/10 rounded-xl p-3">
                <p className="text-[10px] text-accent">
                  ✓ The account will be created with email verified. The company can log in immediately using the credentials above.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 pt-3 border-t border-border/20 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => step > 0 ? setStep(step - 1) : onOpenChange(false)}
          >
            <ChevronLeft className="h-3.5 w-3.5 mr-1" />
            {step > 0 ? "Back" : "Cancel"}
          </Button>

          {step < 3 ? (
            <Button
              size="sm"
              className="text-xs"
              disabled={!canProceed()}
              onClick={() => setStep(step + 1)}
            >
              Next <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          ) : (
            <Button
              size="sm"
              className="text-xs"
              disabled={loading}
              onClick={handleCreate}
            >
              {loading ? (
                <><Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> Creating...</>
              ) : (
                <><Check className="h-3.5 w-3.5 mr-1" /> Create Account</>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
