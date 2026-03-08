import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Star, Phone, User } from "lucide-react";

const drivers = [
  { name: "Erik Müller", phone: "+49 170 1234567", license: "CE", truck: "T-045", trip: "Amsterdam → Berlin", rating: 4.8, status: "active" },
  { name: "Sophie Martin", phone: "+33 6 12345678", license: "CE", truck: "T-089", trip: "Paris → London", rating: 4.9, status: "in-transit" },
  { name: "Carlos Garcia", phone: "+34 612 345678", license: "C", truck: "T-112", trip: "—", rating: 4.5, status: "idle" },
  { name: "Luca Romano", phone: "+39 320 1234567", license: "CE", truck: "T-023", trip: "Rome → Milan", rating: 4.7, status: "active" },
  { name: "Jan Novák", phone: "+420 777 123456", license: "CE", truck: "T-067", trip: "—", rating: 4.3, status: "idle" },
  { name: "Anna Jensen", phone: "+45 20 123456", license: "C", truck: "T-098", trip: "Hamburg → Copenhagen", rating: 4.6, status: "active" },
];

const DriversPage = () => {
  return (
    <AppLayout title="Drivers" subtitle="Driver profiles and assignments">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {drivers.map((driver, i) => (
          <div
            key={driver.name}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                  {driver.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display">{driver.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star className="h-3 w-3 text-warning fill-warning" /> {driver.rating}
                  </p>
                </div>
              </div>
              <StatusBadge status={driver.status} />
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</span>
                <span className="font-medium text-xs">{driver.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">License</span>
                <span className="font-medium">{driver.license}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Truck</span>
                <span className="font-mono text-primary text-xs">{driver.truck}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Trip</span>
                <span className="font-medium text-xs">{driver.trip}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default DriversPage;
