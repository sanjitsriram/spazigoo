import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, MapPin, Calendar } from "lucide-react";
import { toast } from "sonner";
import { DynamicPricingWidget } from "@/components/DynamicPricingWidget";

interface PublishSpaceModalProps {
  trigger?: React.ReactNode;
}

export function PublishSpaceModal({ trigger }: PublishSpaceModalProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("available");
  const [truckId, setTruckId] = useState("");
  const [freeUnits, setFreeUnits] = useState("");
  const [unitType, setUnitType] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [price, setPrice] = useState("");

  const handlePublish = () => {
    if (!truckId || !freeUnits || !origin || !destination) {
      toast.error("Please fill in all required fields", {
        description: "Truck, capacity, origin, and destination are required.",
      });
      return;
    }
    toast.success("Free space published!", {
      description: `${truckId}: ${freeUnits} ${unitType || "units"} on ${origin} → ${destination}`,
    });
    setOpen(false);
    setTruckId(""); setFreeUnits(""); setUnitType(""); setOrigin(""); setDestination(""); setDateTime(""); setStatus("available"); setPrice("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gradient-primary text-primary-foreground glow-primary">
            <Plus className="h-4 w-4 mr-1" /> Publish Space
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-border/40 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Publish Free Space</DialogTitle>
          <p className="text-xs text-muted-foreground">Add available truck capacity</p>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Truck ID *</Label>
            <Select value={truckId} onValueChange={setTruckId}>
              <SelectTrigger className="bg-secondary/50 border-border/30">
                <SelectValue placeholder="Select Truck" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="T-045">T-045 — Semi-Trailer</SelectItem>
                <SelectItem value="T-089">T-089 — Refrigerated</SelectItem>
                <SelectItem value="T-112">T-112 — Flatbed</SelectItem>
                <SelectItem value="T-023">T-023 — Box Truck</SelectItem>
                <SelectItem value="T-067">T-067 — Semi-Trailer</SelectItem>
                <SelectItem value="T-098">T-098 — Curtain-Side</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Free Units *</Label>
              <Input type="number" placeholder="0.00" className="bg-secondary/50 border-border/30" value={freeUnits} onChange={(e) => setFreeUnits(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Unit Type</Label>
              <Select value={unitType} onValueChange={setUnitType}>
                <SelectTrigger className="bg-secondary/50 border-border/30">
                  <SelectValue placeholder="m³" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="m³">m³</SelectItem>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="pallets">pallets</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Route *</Label>
            <div className="space-y-2">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
                <Input placeholder="Origin (e.g. Delhi)" className="pl-9 bg-secondary/50 border-border/30" value={origin} onChange={(e) => setOrigin(e.target.value)} />
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                <Input placeholder="Destination (e.g. Mumbai)" className="pl-9 bg-secondary/50 border-border/30" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Dynamic Pricing Widget */}
          {origin && destination && (
            <DynamicPricingWidget
              originCity={origin}
              destinationCity={destination}
              weightKg={unitType === "kg" ? parseFloat(freeUnits) || undefined : undefined}
              onPriceSelect={(p) => setPrice(String(p))}
            />
          )}

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Price (€)</Label>
            <Input type="number" placeholder="Enter price" className="bg-secondary/50 border-border/30" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Availability Date & Time</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="datetime-local" className="pl-9 bg-secondary/50 border-border/30" value={dateTime} onChange={(e) => setDateTime(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Initial Status</Label>
            <div className="flex gap-2">
              {["available", "reserved", "closed"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    status === s
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary/50 text-muted-foreground border-border/30 hover:border-primary/30"
                  }`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <Button className="w-full gradient-primary text-primary-foreground glow-primary mt-2" onClick={handlePublish}>
            <Plus className="h-4 w-4 mr-1" /> Publish Space
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
