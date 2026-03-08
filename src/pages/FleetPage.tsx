import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Truck, Fuel, MapPin } from "lucide-react";

const trucks = [
  { id: "T-045", type: "Semi-Trailer", capacity: "24 pallets", driver: "Erik Müller", status: "active", route: "Amsterdam → Berlin", fuel: 72 },
  { id: "T-089", type: "Refrigerated", capacity: "18 pallets", driver: "Sophie Martin", status: "in-transit", route: "Paris → London", fuel: 58 },
  { id: "T-112", type: "Flatbed", capacity: "20 pallets", driver: "Carlos Garcia", status: "idle", route: "—", fuel: 91 },
  { id: "T-023", type: "Box Truck", capacity: "12 pallets", driver: "Luca Romano", status: "active", route: "Rome → Milan", fuel: 45 },
  { id: "T-067", type: "Semi-Trailer", capacity: "24 pallets", driver: "Jan Novák", status: "maintenance", route: "—", fuel: 33 },
  { id: "T-098", type: "Curtain-Side", capacity: "22 pallets", driver: "Anna Jensen", status: "active", route: "Hamburg → Copenhagen", fuel: 67 },
];

const FleetPage = () => {
  return (
    <AppLayout title="Fleet Management" subtitle="Manage trucks and vehicles">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {trucks.map((truck, i) => (
          <div
            key={truck.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display">{truck.id}</h3>
                  <p className="text-xs text-muted-foreground">{truck.type}</p>
                </div>
              </div>
              <StatusBadge status={truck.status} />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Capacity</span>
                <span className="font-medium">{truck.capacity}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Driver</span>
                <span className="font-medium">{truck.driver}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Route</span>
                <span className="font-medium text-xs">{truck.route}</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span>
                  <span className="font-medium">{truck.fuel}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${truck.fuel}%`,
                      backgroundColor: truck.fuel > 60 ? "hsl(160, 84%, 39%)" : truck.fuel > 30 ? "hsl(38, 92%, 50%)" : "hsl(0, 84%, 60%)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default FleetPage;
