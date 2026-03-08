import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  Star, Phone, Search, Filter, Users, Activity, Award, MapPin,
  ShieldCheck, ShieldAlert, UserCheck, UserX, Building2, Truck,
  MoreVertical, Ban, CheckCircle2, Eye, TrendingUp, Mail,
  Package, DollarSign, Clock, Fuel, Wrench, FileText, Calendar,
  Route, BarChart3, Shield, AlertTriangle, ChevronRight, Globe,
  Hash, Gauge, Navigation,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

/* ─── Rich Company Data ─── */
interface DriverInfo {
  name: string;
  phone: string;
  license: string;
  truck: string;
  status: string;
  trips: number;
  rating: number;
  joined: string;
  onTimeRate: number;
}

interface TruckInfo {
  id: string;
  plate: string;
  model: string;
  year: number;
  status: string;
  mileage: string;
  fuelLevel: number;
  nextService: string;
  insuranceExpiry: string;
  capacity: string;
  assignedDriver: string;
}

interface OrderInfo {
  id: string;
  route: string;
  status: string;
  date: string;
  value: string;
  driver: string;
}

interface CompanyUser {
  name: string;
  email: string;
  role: string;
  status: string;
  joined: string;
  verified: boolean;
  orders: number;
  revenue: string;
  rating: number;
  lastActive: string;
  // Extended detail data
  phone: string;
  address: string;
  country: string;
  licenseNo: string;
  completedOrders: number;
  activeOrders: number;
  cancelledOrders: number;
  avgDeliveryTime: string;
  onTimeRate: number;
  disputeCount: number;
  fleetHealth: number;
  drivers: DriverInfo[];
  trucks: TruckInfo[];
  recentOrders: OrderInfo[];
  topRoutes: { from: string; to: string; count: number; revenue: string }[];
  monthlyRevenue: { month: string; amount: string }[];
}

const allUsers: CompanyUser[] = [
  {
    name: "TransEurope GmbH", email: "ops@transeurope.de", role: "transport_company", status: "active",
    joined: "2026-03-07", verified: true, orders: 1284, revenue: "€482K", rating: 4.8, lastActive: "2h ago",
    phone: "+49 30 1234 5678", address: "Friedrichstraße 42, Berlin", country: "Germany", licenseNo: "DE-TRN-20241",
    completedOrders: 1156, activeOrders: 98, cancelledOrders: 30, avgDeliveryTime: "18h", onTimeRate: 94,
    disputeCount: 3, fleetHealth: 87,
    drivers: [
      { name: "Erik Müller", phone: "+49 170 1234567", license: "CE", truck: "T-045", status: "active", trips: 142, rating: 4.8, joined: "2025-06-12", onTimeRate: 96 },
      { name: "Hans Weber", phone: "+49 171 2345678", license: "CE", truck: "T-046", status: "active", trips: 198, rating: 4.9, joined: "2025-04-08", onTimeRate: 98 },
      { name: "Klaus Fischer", phone: "+49 172 3456789", license: "C", truck: "T-047", status: "in-transit", trips: 87, rating: 4.5, joined: "2025-09-20", onTimeRate: 91 },
      { name: "Peter Schmidt", phone: "+49 173 4567890", license: "CE", truck: "T-048", status: "idle", trips: 156, rating: 4.7, joined: "2025-03-15", onTimeRate: 95 },
      { name: "Wolfgang Braun", phone: "+49 174 5678901", license: "CE", truck: "T-049", status: "active", trips: 221, rating: 4.6, joined: "2024-11-02", onTimeRate: 93 },
      { name: "Jürgen Hartmann", phone: "+49 175 6789012", license: "C", truck: "T-050", status: "off-duty", trips: 63, rating: 4.3, joined: "2025-12-01", onTimeRate: 88 },
    ],
    trucks: [
      { id: "T-045", plate: "B-TE 4501", model: "MAN TGX 18.510", year: 2024, status: "active", mileage: "42,300 km", fuelLevel: 78, nextService: "2026-04-15", insuranceExpiry: "2026-12-31", capacity: "24t", assignedDriver: "Erik Müller" },
      { id: "T-046", plate: "B-TE 4602", model: "Volvo FH 500", year: 2023, status: "active", mileage: "68,100 km", fuelLevel: 55, nextService: "2026-03-28", insuranceExpiry: "2026-11-30", capacity: "24t", assignedDriver: "Hans Weber" },
      { id: "T-047", plate: "B-TE 4703", model: "Scania R 450", year: 2024, status: "in-transit", mileage: "31,200 km", fuelLevel: 42, nextService: "2026-05-10", insuranceExpiry: "2027-01-15", capacity: "20t", assignedDriver: "Klaus Fischer" },
      { id: "T-048", plate: "B-TE 4804", model: "DAF XG+ 530", year: 2025, status: "idle", mileage: "12,800 km", fuelLevel: 91, nextService: "2026-07-01", insuranceExpiry: "2027-03-20", capacity: "24t", assignedDriver: "Peter Schmidt" },
      { id: "T-049", plate: "B-TE 4905", model: "Mercedes Actros L", year: 2023, status: "active", mileage: "87,500 km", fuelLevel: 34, nextService: "2026-03-20", insuranceExpiry: "2026-10-15", capacity: "26t", assignedDriver: "Wolfgang Braun" },
    ],
    recentOrders: [
      { id: "ORD-4821", route: "Berlin → Amsterdam", status: "delivered", date: "2026-03-07", value: "€2,450", driver: "Erik Müller" },
      { id: "ORD-4820", route: "Hamburg → Paris", status: "in-transit", date: "2026-03-07", value: "€3,100", driver: "Hans Weber" },
      { id: "ORD-4819", route: "Munich → Milan", status: "in-transit", date: "2026-03-06", value: "€2,800", driver: "Klaus Fischer" },
      { id: "ORD-4818", route: "Berlin → Warsaw", status: "delivered", date: "2026-03-06", value: "€1,900", driver: "Wolfgang Braun" },
      { id: "ORD-4817", route: "Frankfurt → Vienna", status: "delivered", date: "2026-03-05", value: "€2,200", driver: "Peter Schmidt" },
    ],
    topRoutes: [
      { from: "Berlin", to: "Amsterdam", count: 234, revenue: "€89K" },
      { from: "Hamburg", to: "Paris", count: 189, revenue: "€72K" },
      { from: "Munich", to: "Milan", count: 156, revenue: "€61K" },
      { from: "Frankfurt", to: "Vienna", count: 112, revenue: "€43K" },
    ],
    monthlyRevenue: [
      { month: "Oct", amount: "€62K" }, { month: "Nov", amount: "€71K" },
      { month: "Dec", amount: "€58K" }, { month: "Jan", amount: "€79K" },
      { month: "Feb", amount: "€85K" }, { month: "Mar", amount: "€92K" },
    ],
  },
  {
    name: "FastGoods Ltd", email: "info@fastgoods.co.uk", role: "business", status: "active",
    joined: "2026-03-07", verified: true, orders: 567, revenue: "€215K", rating: 4.6, lastActive: "15m ago",
    phone: "+44 20 7946 0958", address: "10 Downing Business Park, London", country: "UK", licenseNo: "UK-BIZ-30892",
    completedOrders: 498, activeOrders: 52, cancelledOrders: 17, avgDeliveryTime: "24h", onTimeRate: 89,
    disputeCount: 5, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-B201", route: "London → Manchester", status: "delivered", date: "2026-03-07", value: "€1,200", driver: "Carrier assigned" },
      { id: "ORD-B200", route: "London → Edinburgh", status: "in-transit", date: "2026-03-06", value: "€1,800", driver: "Carrier assigned" },
    ],
    topRoutes: [
      { from: "London", to: "Manchester", count: 145, revenue: "€52K" },
      { from: "London", to: "Edinburgh", count: 98, revenue: "€38K" },
    ],
    monthlyRevenue: [
      { month: "Oct", amount: "€28K" }, { month: "Nov", amount: "€33K" },
      { month: "Dec", amount: "€25K" }, { month: "Jan", amount: "€41K" },
      { month: "Feb", amount: "€39K" }, { month: "Mar", amount: "€44K" },
    ],
  },
  {
    name: "Marco Rossi", email: "marco@driver.it", role: "driver", status: "pending",
    joined: "2026-03-06", verified: false, orders: 87, revenue: "€34K", rating: 4.5, lastActive: "1d ago",
    phone: "+39 320 1234567", address: "Via Roma 15, Rome", country: "Italy", licenseNo: "IT-DRV-88432",
    completedOrders: 82, activeOrders: 5, cancelledOrders: 0, avgDeliveryTime: "14h", onTimeRate: 92,
    disputeCount: 0, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-D101", route: "Rome → Milan", status: "delivered", date: "2026-03-06", value: "€890", driver: "Marco Rossi" },
    ],
    topRoutes: [{ from: "Rome", to: "Milan", count: 42, revenue: "€16K" }],
    monthlyRevenue: [
      { month: "Oct", amount: "€4K" }, { month: "Nov", amount: "€5K" },
      { month: "Dec", amount: "€6K" }, { month: "Jan", amount: "€7K" },
      { month: "Feb", amount: "€6K" }, { month: "Mar", amount: "€6K" },
    ],
  },
  {
    name: "NordFreight AS", email: "dispatch@nordfreight.no", role: "transport_company", status: "active",
    joined: "2026-03-06", verified: true, orders: 2103, revenue: "€891K", rating: 4.9, lastActive: "5m ago",
    phone: "+47 22 12 34 56", address: "Havneveien 8, Oslo", country: "Norway", licenseNo: "NO-TRN-10432",
    completedOrders: 1945, activeOrders: 128, cancelledOrders: 30, avgDeliveryTime: "16h", onTimeRate: 97,
    disputeCount: 1, fleetHealth: 94,
    drivers: [
      { name: "Olav Pedersen", phone: "+47 900 12345", license: "CE", truck: "NF-001", status: "active", trips: 312, rating: 4.9, joined: "2024-06-01", onTimeRate: 98 },
      { name: "Lars Andersen", phone: "+47 901 23456", license: "CE", truck: "NF-002", status: "active", trips: 287, rating: 4.8, joined: "2024-08-15", onTimeRate: 97 },
      { name: "Knut Johansen", phone: "+47 902 34567", license: "CE", truck: "NF-003", status: "in-transit", trips: 245, rating: 4.9, joined: "2024-05-10", onTimeRate: 99 },
      { name: "Bjørn Nilsen", phone: "+47 903 45678", license: "C", truck: "NF-004", status: "active", trips: 198, rating: 4.7, joined: "2024-11-20", onTimeRate: 95 },
      { name: "Sven Eriksen", phone: "+47 904 56789", license: "CE", truck: "NF-005", status: "idle", trips: 167, rating: 4.8, joined: "2025-01-08", onTimeRate: 96 },
      { name: "Magnus Bakke", phone: "+47 905 67890", license: "CE", truck: "NF-006", status: "active", trips: 203, rating: 4.6, joined: "2025-03-22", onTimeRate: 94 },
      { name: "Torstein Haugen", phone: "+47 906 78901", license: "CE", truck: "NF-007", status: "off-duty", trips: 89, rating: 4.5, joined: "2025-07-14", onTimeRate: 91 },
      { name: "Henrik Berg", phone: "+47 907 89012", license: "C", truck: "NF-008", status: "active", trips: 142, rating: 4.7, joined: "2025-09-01", onTimeRate: 96 },
    ],
    trucks: [
      { id: "NF-001", plate: "EK 12345", model: "Volvo FH16 750", year: 2025, status: "active", mileage: "28,400 km", fuelLevel: 82, nextService: "2026-05-01", insuranceExpiry: "2027-01-15", capacity: "30t", assignedDriver: "Olav Pedersen" },
      { id: "NF-002", plate: "EK 23456", model: "Scania S 770", year: 2024, status: "active", mileage: "54,700 km", fuelLevel: 61, nextService: "2026-04-10", insuranceExpiry: "2026-12-20", capacity: "28t", assignedDriver: "Lars Andersen" },
      { id: "NF-003", plate: "EK 34567", model: "MAN TGX 18.640", year: 2024, status: "in-transit", mileage: "47,200 km", fuelLevel: 38, nextService: "2026-04-25", insuranceExpiry: "2027-02-28", capacity: "26t", assignedDriver: "Knut Johansen" },
      { id: "NF-004", plate: "EK 45678", model: "Mercedes Actros", year: 2023, status: "active", mileage: "72,100 km", fuelLevel: 73, nextService: "2026-03-30", insuranceExpiry: "2026-11-10", capacity: "24t", assignedDriver: "Bjørn Nilsen" },
      { id: "NF-005", plate: "EK 56789", model: "DAF XG+ 530", year: 2025, status: "idle", mileage: "15,300 km", fuelLevel: 95, nextService: "2026-06-15", insuranceExpiry: "2027-04-01", capacity: "24t", assignedDriver: "Sven Eriksen" },
      { id: "NF-006", plate: "EK 67890", model: "Volvo FH 540", year: 2024, status: "active", mileage: "39,800 km", fuelLevel: 47, nextService: "2026-04-20", insuranceExpiry: "2027-01-30", capacity: "26t", assignedDriver: "Magnus Bakke" },
      { id: "NF-007", plate: "EK 78901", model: "Scania R 500", year: 2023, status: "maintenance", mileage: "81,400 km", fuelLevel: 12, nextService: "2026-03-12", insuranceExpiry: "2026-10-05", capacity: "22t", assignedDriver: "Torstein Haugen" },
    ],
    recentOrders: [
      { id: "ORD-7102", route: "Oslo → Stockholm", status: "delivered", date: "2026-03-07", value: "€3,200", driver: "Olav Pedersen" },
      { id: "ORD-7101", route: "Bergen → Copenhagen", status: "in-transit", date: "2026-03-07", value: "€4,100", driver: "Knut Johansen" },
      { id: "ORD-7100", route: "Oslo → Helsinki", status: "in-transit", date: "2026-03-06", value: "€3,800", driver: "Lars Andersen" },
      { id: "ORD-7099", route: "Trondheim → Hamburg", status: "delivered", date: "2026-03-06", value: "€5,200", driver: "Magnus Bakke" },
      { id: "ORD-7098", route: "Stavanger → Rotterdam", status: "delivered", date: "2026-03-05", value: "€4,600", driver: "Henrik Berg" },
    ],
    topRoutes: [
      { from: "Oslo", to: "Stockholm", count: 342, revenue: "€142K" },
      { from: "Bergen", to: "Copenhagen", count: 278, revenue: "€118K" },
      { from: "Oslo", to: "Helsinki", count: 201, revenue: "€96K" },
      { from: "Trondheim", to: "Hamburg", count: 165, revenue: "€78K" },
    ],
    monthlyRevenue: [
      { month: "Oct", amount: "€120K" }, { month: "Nov", amount: "€135K" },
      { month: "Dec", amount: "€98K" }, { month: "Jan", amount: "€152K" },
      { month: "Feb", amount: "€148K" }, { month: "Mar", amount: "€161K" },
    ],
  },
  {
    name: "Elena Müller", email: "elena.m@driver.de", role: "driver", status: "suspended",
    joined: "2026-03-05", verified: true, orders: 34, revenue: "€12K", rating: 3.8, lastActive: "3d ago",
    phone: "+49 176 9876543", address: "Hauptstraße 7, Munich", country: "Germany", licenseNo: "DE-DRV-55123",
    completedOrders: 30, activeOrders: 0, cancelledOrders: 4, avgDeliveryTime: "22h", onTimeRate: 76,
    disputeCount: 4, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-D055", route: "Munich → Prague", status: "cancelled", date: "2026-03-03", value: "€950", driver: "Elena Müller" },
    ],
    topRoutes: [{ from: "Munich", to: "Prague", count: 18, revenue: "€7K" }],
    monthlyRevenue: [
      { month: "Oct", amount: "€2K" }, { month: "Nov", amount: "€3K" },
      { month: "Dec", amount: "€1K" }, { month: "Jan", amount: "€2K" },
      { month: "Feb", amount: "€2K" }, { month: "Mar", amount: "€0" },
    ],
  },
  {
    name: "Erik Müller", email: "erik@transeurope.de", role: "driver", status: "active",
    joined: "2026-02-28", verified: true, orders: 142, revenue: "€48K", rating: 4.8, lastActive: "30m ago",
    phone: "+49 170 1234567", address: "Berliner Str 22, Berlin", country: "Germany", licenseNo: "DE-DRV-71234",
    completedOrders: 138, activeOrders: 4, cancelledOrders: 0, avgDeliveryTime: "16h", onTimeRate: 96,
    disputeCount: 0, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-4821", route: "Berlin → Amsterdam", status: "delivered", date: "2026-03-07", value: "€2,450", driver: "Erik Müller" },
    ],
    topRoutes: [{ from: "Berlin", to: "Amsterdam", count: 67, revenue: "€24K" }],
    monthlyRevenue: [
      { month: "Oct", amount: "€6K" }, { month: "Nov", amount: "€8K" },
      { month: "Dec", amount: "€7K" }, { month: "Jan", amount: "€9K" },
      { month: "Feb", amount: "€9K" }, { month: "Mar", amount: "€9K" },
    ],
  },
  {
    name: "LogiPrime SA", email: "admin@logiprime.ch", role: "transport_company", status: "active",
    joined: "2026-02-20", verified: true, orders: 856, revenue: "€345K", rating: 4.7, lastActive: "10m ago",
    phone: "+41 44 123 45 67", address: "Bahnhofstrasse 12, Zurich", country: "Switzerland", licenseNo: "CH-TRN-40221",
    completedOrders: 789, activeOrders: 54, cancelledOrders: 13, avgDeliveryTime: "20h", onTimeRate: 91,
    disputeCount: 2, fleetHealth: 82,
    drivers: [
      { name: "Markus Steiner", phone: "+41 79 123 4567", license: "CE", truck: "LP-01", status: "active", trips: 178, rating: 4.8, joined: "2025-02-10", onTimeRate: 95 },
      { name: "Thomas Keller", phone: "+41 79 234 5678", license: "CE", truck: "LP-02", status: "in-transit", trips: 145, rating: 4.6, joined: "2025-05-18", onTimeRate: 92 },
      { name: "Andreas Meier", phone: "+41 79 345 6789", license: "C", truck: "LP-03", status: "active", trips: 112, rating: 4.7, joined: "2025-08-01", onTimeRate: 93 },
    ],
    trucks: [
      { id: "LP-01", plate: "ZH 12345", model: "Volvo FH 460", year: 2024, status: "active", mileage: "35,600 km", fuelLevel: 67, nextService: "2026-04-20", insuranceExpiry: "2027-01-10", capacity: "24t", assignedDriver: "Markus Steiner" },
      { id: "LP-02", plate: "ZH 23456", model: "MAN TGS 18.470", year: 2023, status: "in-transit", mileage: "52,100 km", fuelLevel: 41, nextService: "2026-03-25", insuranceExpiry: "2026-12-15", capacity: "22t", assignedDriver: "Thomas Keller" },
      { id: "LP-03", plate: "ZH 34567", model: "Scania P 410", year: 2024, status: "active", mileage: "22,800 km", fuelLevel: 85, nextService: "2026-06-10", insuranceExpiry: "2027-03-01", capacity: "20t", assignedDriver: "Andreas Meier" },
    ],
    recentOrders: [
      { id: "ORD-L501", route: "Zurich → Milan", status: "delivered", date: "2026-03-07", value: "€1,900", driver: "Markus Steiner" },
      { id: "ORD-L500", route: "Geneva → Lyon", status: "in-transit", date: "2026-03-06", value: "€2,300", driver: "Thomas Keller" },
    ],
    topRoutes: [
      { from: "Zurich", to: "Milan", count: 187, revenue: "€72K" },
      { from: "Geneva", to: "Lyon", count: 134, revenue: "€51K" },
      { from: "Basel", to: "Frankfurt", count: 98, revenue: "€38K" },
    ],
    monthlyRevenue: [
      { month: "Oct", amount: "€45K" }, { month: "Nov", amount: "€52K" },
      { month: "Dec", amount: "€39K" }, { month: "Jan", amount: "€61K" },
      { month: "Feb", amount: "€58K" }, { month: "Mar", amount: "€63K" },
    ],
  },
  {
    name: "Sophie Martin", email: "sophie@carrier.fr", role: "driver", status: "active",
    joined: "2026-02-25", verified: true, orders: 198, revenue: "€67K", rating: 4.9, lastActive: "1h ago",
    phone: "+33 6 12345678", address: "12 Rue de la Paix, Paris", country: "France", licenseNo: "FR-DRV-22876",
    completedOrders: 193, activeOrders: 5, cancelledOrders: 0, avgDeliveryTime: "15h", onTimeRate: 98,
    disputeCount: 0, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-D201", route: "Paris → London", status: "in-transit", date: "2026-03-07", value: "€2,100", driver: "Sophie Martin" },
    ],
    topRoutes: [{ from: "Paris", to: "London", count: 89, revenue: "€32K" }],
    monthlyRevenue: [
      { month: "Oct", amount: "€9K" }, { month: "Nov", amount: "€10K" },
      { month: "Dec", amount: "€11K" }, { month: "Jan", amount: "€12K" },
      { month: "Feb", amount: "€12K" }, { month: "Mar", amount: "€13K" },
    ],
  },
  {
    name: "ShipFast BV", email: "hello@shipfast.nl", role: "business", status: "active",
    joined: "2026-02-15", verified: true, orders: 423, revenue: "€178K", rating: 4.4, lastActive: "45m ago",
    phone: "+31 20 123 4567", address: "Keizersgracht 100, Amsterdam", country: "Netherlands", licenseNo: "NL-BIZ-19823",
    completedOrders: 378, activeOrders: 35, cancelledOrders: 10, avgDeliveryTime: "26h", onTimeRate: 85,
    disputeCount: 7, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-B301", route: "Amsterdam → Brussels", status: "delivered", date: "2026-03-07", value: "€980", driver: "Carrier assigned" },
    ],
    topRoutes: [
      { from: "Amsterdam", to: "Brussels", count: 112, revenue: "€42K" },
      { from: "Rotterdam", to: "Antwerp", count: 87, revenue: "€31K" },
    ],
    monthlyRevenue: [
      { month: "Oct", amount: "€22K" }, { month: "Nov", amount: "€28K" },
      { month: "Dec", amount: "€19K" }, { month: "Jan", amount: "€34K" },
      { month: "Feb", amount: "€31K" }, { month: "Mar", amount: "€36K" },
    ],
  },
  {
    name: "Carlos Garcia", email: "carlos@freelance.es", role: "driver", status: "active",
    joined: "2026-02-10", verified: false, orders: 87, revenue: "€29K", rating: 4.5, lastActive: "2h ago",
    phone: "+34 612 345678", address: "Calle Mayor 5, Madrid", country: "Spain", licenseNo: "ES-DRV-67432",
    completedOrders: 84, activeOrders: 3, cancelledOrders: 0, avgDeliveryTime: "19h", onTimeRate: 90,
    disputeCount: 1, fleetHealth: 0,
    drivers: [], trucks: [],
    recentOrders: [
      { id: "ORD-D301", route: "Madrid → Lisbon", status: "in-transit", date: "2026-03-07", value: "€1,100", driver: "Carlos Garcia" },
    ],
    topRoutes: [{ from: "Madrid", to: "Lisbon", count: 34, revenue: "€12K" }],
    monthlyRevenue: [
      { month: "Oct", amount: "€3K" }, { month: "Nov", amount: "€4K" },
      { month: "Dec", amount: "€5K" }, { month: "Jan", amount: "€6K" },
      { month: "Feb", amount: "€5K" }, { month: "Mar", amount: "€6K" },
    ],
  },
];

const roleColors: Record<string, string> = {
  transport_company: "bg-primary/10 text-primary",
  business: "bg-accent/10 text-accent",
  driver: "bg-warning/10 text-warning",
  admin: "bg-destructive/10 text-destructive",
};

const roleIcons: Record<string, any> = {
  transport_company: Building2,
  business: Truck,
  driver: Users,
  admin: ShieldCheck,
};

const statusDot: Record<string, string> = {
  active: "bg-accent",
  "in-transit": "bg-primary",
  idle: "bg-warning",
  "off-duty": "bg-muted-foreground",
  maintenance: "bg-destructive",
  pending: "bg-warning",
  suspended: "bg-destructive",
  delivered: "bg-accent",
  cancelled: "bg-destructive",
};

/* ─── Driver Profile Panel ─── */
const DriverProfilePanel = ({ driver, truck, onBack }: { driver: DriverInfo; truck?: TruckInfo; onBack: () => void }) => (
  <div className="animate-fade-in space-y-3">
    <Button variant="ghost" size="sm" className="text-xs text-muted-foreground -ml-2 mb-1" onClick={onBack}>
      ← Back to drivers
    </Button>

    {/* Driver Header */}
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="h-14 w-14 rounded-full gradient-primary flex items-center justify-center text-lg font-bold text-primary-foreground">
          {driver.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold">{driver.name}</h3>
          <p className="text-[10px] text-muted-foreground">{driver.phone}</p>
          <div className="flex items-center gap-2 mt-1">
            <div className={`h-1.5 w-1.5 rounded-full ${statusDot[driver.status] || "bg-muted-foreground"}`} />
            <span className="text-[10px] capitalize text-muted-foreground">{driver.status}</span>
            <span className="text-[10px] text-muted-foreground">· Since {driver.joined}</span>
          </div>
        </div>
      </div>
    </div>

    {/* Performance KPIs */}
    <div className="grid grid-cols-4 gap-2">
      {[
        { icon: Package, label: "Trips", value: String(driver.trips), color: "text-primary" },
        { icon: Star, label: "Rating", value: String(driver.rating), color: "text-warning" },
        { icon: TrendingUp, label: "On-Time", value: `${driver.onTimeRate}%`, color: "text-accent" },
        { icon: FileText, label: "License", value: driver.license, color: "text-muted-foreground" },
      ].map(({ icon: Icon, label, value, color }) => (
        <div key={label} className="glass rounded-xl p-3 text-center">
          <Icon className={`h-3.5 w-3.5 mx-auto mb-1 ${color}`} />
          <p className="text-sm font-bold">{value}</p>
          <p className="text-[9px] text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>

    {/* Performance Bar */}
    <div className="glass rounded-xl p-4">
      <h4 className="text-xs font-semibold mb-2 flex items-center gap-2">
        <Activity className="h-3.5 w-3.5 text-accent" /> Performance Score
      </h4>
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-secondary/50 rounded-full h-2 overflow-hidden">
          <div className={`h-full rounded-full ${driver.onTimeRate >= 90 ? 'bg-accent' : driver.onTimeRate >= 75 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${driver.onTimeRate}%` }} />
        </div>
        <span className="text-sm font-bold">{driver.onTimeRate}%</span>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3 text-[10px]">
        <div className="bg-secondary/30 rounded-lg p-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Trips</span>
            <span className="font-bold">{driver.trips}</span>
          </div>
        </div>
        <div className="bg-secondary/30 rounded-lg p-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">On-Time Deliveries</span>
            <span className="font-bold">{Math.round(driver.trips * driver.onTimeRate / 100)}</span>
          </div>
        </div>
      </div>
    </div>

    {/* Assigned Truck */}
    {truck && (
      <div className="glass rounded-xl p-4">
        <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
          <Truck className="h-3.5 w-3.5 text-primary" /> Assigned Vehicle
        </h4>
        <div className="space-y-2 text-xs">
          {[
            { label: "Truck ID", value: truck.id },
            { label: "Plate", value: truck.plate },
            { label: "Model", value: `${truck.model} (${truck.year})` },
            { label: "Capacity", value: truck.capacity },
            { label: "Mileage", value: truck.mileage },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[10px] mt-3 pt-2 border-t border-border/10">
          <Fuel className="h-3 w-3 text-muted-foreground" />
          <div className="flex-1 bg-secondary/50 rounded-full h-1.5 overflow-hidden">
            <div className={`h-full rounded-full ${truck.fuelLevel > 50 ? 'bg-accent' : truck.fuelLevel > 25 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${truck.fuelLevel}%` }} />
          </div>
          <span className="font-medium">{truck.fuelLevel}% fuel</span>
        </div>
      </div>
    )}

    {/* Quick Actions */}
    <div className="flex gap-2">
      <Button variant="outline" size="sm" className="text-xs flex-1 border-border/30" onClick={() => toast.success(`Calling ${driver.name}`, { description: driver.phone })}>
        <Phone className="h-3.5 w-3.5 mr-1" /> Call
      </Button>
      <Button variant="outline" size="sm" className="text-xs flex-1 border-border/30" onClick={() => toast.info(`Email sent to ${driver.name}`)}>
        <Mail className="h-3.5 w-3.5 mr-1" /> Email
      </Button>
    </div>
  </div>
);

/* ─── Company Detail Panel ─── */
const CompanyDetailPanel = ({ user, onClose, onAction }: { user: CompanyUser; onClose: () => void; onAction: (user: CompanyUser, action: string) => void }) => {
  const isLogistics = user.role === "transport_company";
  const orderCompletion = Math.round((user.completedOrders / user.orders) * 100);
  const [viewingDriver, setViewingDriver] = useState<DriverInfo | null>(null);

  return (
    <SheetContent className="w-full sm:max-w-xl overflow-hidden bg-background border-border/30 p-0 flex flex-col">
      {/* Header */}
      <div className="p-5 pb-4 border-b border-border/20">
        <SheetHeader className="mb-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-14 w-14 rounded-xl gradient-primary flex items-center justify-center text-lg font-bold text-primary-foreground">
                {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              {user.verified && (
                <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-accent flex items-center justify-center ring-2 ring-background">
                  <CheckCircle2 className="h-3 w-3 text-accent-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-base">{user.name}</SheetTitle>
              <SheetDescription className="text-xs">{user.email}</SheetDescription>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${roleColors[user.role]}`}>
                  {user.role.replace("_", " ")}
                </span>
                <StatusBadge status={user.status} />
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Globe className="h-2.5 w-2.5" /> {user.country}
                </span>
              </div>
            </div>
          </div>
        </SheetHeader>

        {/* Quick KPIs */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {[
            { icon: Package, label: "Orders", value: user.orders.toLocaleString(), color: "text-primary", bg: "bg-primary/10" },
            { icon: DollarSign, label: "Revenue", value: user.revenue, color: "text-accent", bg: "bg-accent/10" },
            { icon: Star, label: "Rating", value: String(user.rating), color: "text-warning", bg: "bg-warning/10" },
            { icon: TrendingUp, label: "On-Time", value: `${user.onTimeRate}%`, color: "text-primary", bg: "bg-primary/10" },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="bg-secondary/30 rounded-lg p-2 text-center">
              <Icon className={`h-3.5 w-3.5 mx-auto mb-0.5 ${color}`} />
              <p className="text-sm font-bold">{value}</p>
              <p className="text-[9px] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabbed Content */}
      <Tabs defaultValue="overview" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="mx-5 mt-3 mb-0 bg-secondary/30 h-8">
          <TabsTrigger value="overview" className="text-[10px] h-6 px-3">Overview</TabsTrigger>
          {isLogistics && <TabsTrigger value="drivers" className="text-[10px] h-6 px-3">Drivers ({user.drivers.length})</TabsTrigger>}
          {isLogistics && <TabsTrigger value="trucks" className="text-[10px] h-6 px-3">Trucks ({user.trucks.length})</TabsTrigger>}
          <TabsTrigger value="orders" className="text-[10px] h-6 px-3">Orders</TabsTrigger>
          <TabsTrigger value="routes" className="text-[10px] h-6 px-3">Routes</TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto px-5 pb-5" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {viewingDriver ? (
            <div className="mt-3">
              <DriverProfilePanel
                driver={viewingDriver}
                truck={user.trucks.find(t => t.id === viewingDriver.truck)}
                onBack={() => setViewingDriver(null)}
              />
            </div>
          ) : (
          <>
          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-3 space-y-3">
            {/* Company Info */}
            <div className="glass rounded-xl p-4">
              <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-primary" /> Company Info
              </h4>
              <div className="space-y-2 text-xs">
                {[
                  { label: "Phone", value: user.phone },
                  { label: "Address", value: user.address },
                  { label: "License", value: user.licenseNo },
                  { label: "Joined", value: user.joined },
                  { label: "Last Active", value: user.lastActive },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium text-right max-w-[60%] truncate">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Breakdown */}
            <div className="glass rounded-xl p-4">
              <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
                <BarChart3 className="h-3.5 w-3.5 text-primary" /> Order Breakdown
              </h4>
              <div className="space-y-2.5">
                {[
                  { label: "Completed", value: user.completedOrders, color: "bg-accent" },
                  { label: "Active", value: user.activeOrders, color: "bg-primary" },
                  { label: "Cancelled", value: user.cancelledOrders, color: "bg-destructive" },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="font-medium">{item.value}</span>
                    </div>
                    <div className="bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                      <div className={`h-full rounded-full ${item.color} transition-all`} style={{ width: `${(item.value / user.orders) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-border/20 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Completion Rate</span>
                <span className="font-bold text-accent">{orderCompletion}%</span>
              </div>
            </div>

            {/* Performance */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: Clock, label: "Avg Delivery", value: user.avgDeliveryTime },
                { icon: AlertTriangle, label: "Disputes", value: String(user.disputeCount) },
                { icon: TrendingUp, label: "On-Time", value: `${user.onTimeRate}%` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="glass rounded-xl p-3 text-center">
                  <Icon className="h-3.5 w-3.5 mx-auto text-muted-foreground mb-1" />
                  <p className="text-sm font-bold">{value}</p>
                  <p className="text-[9px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>

            {/* Fleet Health (logistics only) */}
            {isLogistics && (
              <div className="glass rounded-xl p-4">
                <h4 className="text-xs font-semibold mb-2 flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-accent" /> Fleet Health
                </h4>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="bg-secondary/50 rounded-full h-2 overflow-hidden">
                      <div className={`h-full rounded-full ${user.fleetHealth >= 80 ? 'bg-accent' : user.fleetHealth >= 50 ? 'bg-warning' : 'bg-destructive'} transition-all`} style={{ width: `${user.fleetHealth}%` }} />
                    </div>
                  </div>
                  <span className="text-sm font-bold">{user.fleetHealth}%</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-center text-[10px]">
                  <div className="bg-secondary/30 rounded-lg p-2">
                    <p className="font-bold text-sm">{user.drivers.length}</p>
                    <p className="text-muted-foreground">Total Drivers</p>
                  </div>
                  <div className="bg-secondary/30 rounded-lg p-2">
                    <p className="font-bold text-sm">{user.trucks.length}</p>
                    <p className="text-muted-foreground">Total Trucks</p>
                  </div>
                  <div className="bg-secondary/30 rounded-lg p-2">
                    <p className="font-bold text-sm">{user.drivers.filter(d => d.status === "active" || d.status === "in-transit").length}</p>
                    <p className="text-muted-foreground">Active Now</p>
                  </div>
                </div>
              </div>
            )}

            {/* Monthly Revenue */}
            <div className="glass rounded-xl p-4">
              <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
                <DollarSign className="h-3.5 w-3.5 text-accent" /> Monthly Revenue
              </h4>
              <div className="flex items-end gap-1.5 h-20">
                {user.monthlyRevenue.map((m, i) => {
                  const num = parseInt(m.amount.replace(/[^0-9]/g, ""));
                  const max = Math.max(...user.monthlyRevenue.map(r => parseInt(r.amount.replace(/[^0-9]/g, ""))));
                  return (
                    <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">{m.amount}</span>
                      <div className="w-full bg-secondary/50 rounded-t-sm overflow-hidden" style={{ height: '100%' }}>
                        <div className="w-full bg-primary/60 rounded-t-sm mt-auto" style={{ height: `${(num / max) * 100}%`, marginTop: `${100 - (num / max) * 100}%` }} />
                      </div>
                      <span className="text-[8px] text-muted-foreground">{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* Drivers Tab */}
          {isLogistics && (
            <TabsContent value="drivers" className="mt-3 space-y-2">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground">
                  {user.drivers.filter(d => d.status === "active" || d.status === "in-transit").length} active of {user.drivers.length} total
                </p>
              </div>
              {user.drivers.map((driver, i) => (
                <div key={driver.name} className="glass rounded-xl p-3 animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold shrink-0">
                        {driver.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{driver.name}</p>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span>License: {driver.license}</span>
                          <span>· Truck: <span className="text-primary font-mono">{driver.truck}</span></span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className={`h-1.5 w-1.5 rounded-full ${statusDot[driver.status] || "bg-muted-foreground"}`} />
                      <span className="text-[9px] capitalize text-muted-foreground">{driver.status}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                    <div className="bg-secondary/30 rounded-lg p-1.5">
                      <p className="font-bold text-xs">{driver.trips}</p>
                      <p className="text-muted-foreground">Trips</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-1.5">
                      <div className="flex items-center justify-center gap-0.5">
                        <Star className="h-2.5 w-2.5 text-warning fill-warning" />
                        <span className="font-bold text-xs">{driver.rating}</span>
                      </div>
                      <p className="text-muted-foreground">Rating</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-1.5">
                      <p className="font-bold text-xs">{driver.onTimeRate}%</p>
                      <p className="text-muted-foreground">On-Time</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-1.5">
                      <p className="font-bold text-xs text-muted-foreground">{driver.joined.slice(5)}</p>
                      <p className="text-muted-foreground">Joined</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/10">
                    <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2 flex-1" onClick={() => toast.success(`Calling ${driver.name}`, { description: driver.phone })}>
                      <Phone className="h-3 w-3 mr-1" /> Call
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2 flex-1" onClick={() => toast.info(`Viewing ${driver.name}'s full profile`)}>
                      <Eye className="h-3 w-3 mr-1" /> Profile
                    </Button>
                  </div>
                </div>
              ))}
            </TabsContent>
          )}

          {/* Trucks Tab */}
          {isLogistics && (
            <TabsContent value="trucks" className="mt-3 space-y-2">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted-foreground">
                  {user.trucks.filter(t => t.status === "active" || t.status === "in-transit").length} operational of {user.trucks.length} total
                </p>
              </div>
              {user.trucks.map((truck, i) => (
                <div key={truck.id} className="glass rounded-xl p-3 animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Truck className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs font-bold font-mono">{truck.id} <span className="text-muted-foreground font-sans">· {truck.plate}</span></p>
                        <p className="text-[10px] text-muted-foreground">{truck.model} ({truck.year})</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className={`h-1.5 w-1.5 rounded-full ${statusDot[truck.status] || "bg-muted-foreground"}`} />
                      <span className="text-[9px] capitalize text-muted-foreground">{truck.status}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] mb-2">
                    <div className="flex items-center gap-1.5">
                      <Gauge className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Mileage:</span>
                      <span className="font-medium">{truck.mileage}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Navigation className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Capacity:</span>
                      <span className="font-medium">{truck.capacity}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Driver:</span>
                      <span className="font-medium truncate">{truck.assignedDriver}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Wrench className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Service:</span>
                      <span className="font-medium">{truck.nextService}</span>
                    </div>
                  </div>

                  {/* Fuel bar */}
                  <div className="flex items-center gap-2 text-[10px] mb-2">
                    <Fuel className="h-3 w-3 text-muted-foreground" />
                    <div className="flex-1 bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                      <div className={`h-full rounded-full ${truck.fuelLevel > 50 ? 'bg-accent' : truck.fuelLevel > 25 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${truck.fuelLevel}%` }} />
                    </div>
                    <span className="font-medium w-8 text-right">{truck.fuelLevel}%</span>
                  </div>

                  {/* Insurance */}
                  <div className="flex items-center justify-between text-[10px] pt-2 border-t border-border/10">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Shield className="h-3 w-3" /> Insurance expires
                    </span>
                    <span className={`font-medium ${new Date(truck.insuranceExpiry) < new Date("2026-06-01") ? "text-warning" : "text-muted-foreground"}`}>
                      {truck.insuranceExpiry}
                    </span>
                  </div>
                </div>
              ))}
            </TabsContent>
          )}

          {/* Orders Tab */}
          <TabsContent value="orders" className="mt-3 space-y-2">
            <div className="glass rounded-xl p-3 mb-3">
              <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                <div>
                  <p className="text-lg font-bold text-accent">{user.completedOrders}</p>
                  <p className="text-muted-foreground">Completed</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-primary">{user.activeOrders}</p>
                  <p className="text-muted-foreground">Active</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-destructive">{user.cancelledOrders}</p>
                  <p className="text-muted-foreground">Cancelled</p>
                </div>
              </div>
            </div>
            <h4 className="text-xs font-semibold text-muted-foreground">Recent Orders</h4>
            {user.recentOrders.map((order, i) => (
              <div key={order.id} className="glass rounded-xl p-3 animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono font-bold text-primary">{order.id}</span>
                  <div className="flex items-center gap-1">
                    <div className={`h-1.5 w-1.5 rounded-full ${statusDot[order.status] || "bg-muted-foreground"}`} />
                    <span className="text-[9px] capitalize text-muted-foreground">{order.status}</span>
                  </div>
                </div>
                <div className="space-y-1 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <Route className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">{order.route}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {order.date}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {order.driver}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Value</span>
                    <span className="font-bold text-accent">{order.value}</span>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>

          {/* Routes Tab */}
          <TabsContent value="routes" className="mt-3 space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground mb-1">Top Routes by Volume</h4>
            {user.topRoutes.map((route, i) => (
              <div key={i} className="glass rounded-xl p-3 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-warning" />
                    {route.from} → {route.to}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-secondary/30 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{route.count}</p>
                    <p className="text-muted-foreground">Total Trips</p>
                  </div>
                  <div className="bg-secondary/30 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm text-accent">{route.revenue}</p>
                    <p className="text-muted-foreground">Revenue</p>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>
          {/* Actions at bottom of scroll */}
          <div className="flex gap-2 mt-4 pb-2">
            {!user.verified && (
              <Button size="sm" className="text-xs flex-1" onClick={() => { onAction(user, "verify"); onClose(); }}>
                <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Verify
              </Button>
            )}
            <Button variant="outline" size="sm" className="text-xs flex-1 border-border/30" onClick={() => onAction(user, "email")}>
              <Mail className="h-3.5 w-3.5 mr-1" /> Email
            </Button>
            {user.status === "active" ? (
              <Button variant="outline" size="sm" className="text-xs flex-1 border-destructive/30 text-destructive" onClick={() => { onAction(user, "suspend"); onClose(); }}>
                <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
              </Button>
            ) : user.status === "suspended" ? (
              <Button size="sm" className="text-xs flex-1" onClick={() => { onAction(user, "activate"); onClose(); }}>
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Reactivate
              </Button>
            ) : null}
          </div>
          </>
          )}
        </div>
      </Tabs>
    </SheetContent>
  );
};

/* ─── Admin Users Page ─── */
const AdminUsersPage = () => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<CompanyUser | null>(null);

  const filtered = useMemo(() => {
    return allUsers.filter((u) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = !roleFilter || u.role === roleFilter;
      const matchesStatus = !statusFilter || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [search, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: allUsers.length,
    active: allUsers.filter(u => u.status === "active").length,
    pending: allUsers.filter(u => u.status === "pending").length,
    suspended: allUsers.filter(u => u.status === "suspended").length,
    unverified: allUsers.filter(u => !u.verified).length,
    transportCos: allUsers.filter(u => u.role === "transport_company").length,
    businesses: allUsers.filter(u => u.role === "business").length,
    drivers: allUsers.filter(u => u.role === "driver").length,
  }), []);

  const handleAction = (user: CompanyUser, action: string) => {
    switch (action) {
      case "verify": toast.success(`✅ ${user.name} verified`); break;
      case "suspend": toast.warning(`⚠️ ${user.name} suspended`); break;
      case "activate": toast.success(`✅ ${user.name} activated`); break;
      case "email": toast.info(`📧 Email sent to ${user.email}`); break;
      default: toast.info(`${action} for ${user.name}`);
    }
  };

  return (
    <AppLayout title="User Management" subtitle="Platform users & verification">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Users, label: "Total Users", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Active", value: stats.active, color: "text-accent", bg: "bg-accent/10" },
          { icon: UserCheck, label: "Pending", value: stats.pending, color: "text-warning", bg: "bg-warning/10" },
          { icon: ShieldAlert, label: "Unverified", value: stats.unverified, color: "text-destructive", bg: "bg-destructive/10" },
          { icon: Ban, label: "Suspended", value: stats.suspended, color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Role Distribution */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <h3 className="text-xs font-semibold mb-3">User Distribution</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Transport Companies", count: stats.transportCos, icon: Building2, pct: Math.round((stats.transportCos / stats.total) * 100), color: "bg-primary" },
            { label: "Businesses", count: stats.businesses, icon: Truck, pct: Math.round((stats.businesses / stats.total) * 100), color: "bg-accent" },
            { label: "Drivers", count: stats.drivers, icon: Users, pct: Math.round((stats.drivers / stats.total) * 100), color: "bg-warning" },
          ].map(({ label, count, icon: Icon, pct, color }) => (
            <div key={label} className="bg-secondary/30 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground">{label}</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-lg font-bold">{count}</span>
                <span className="text-[10px] text-muted-foreground">{pct}%</span>
              </div>
              <div className="bg-secondary/50 rounded-full h-1.5 mt-1.5 overflow-hidden">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground text-xs">
                <Filter className="h-3.5 w-3.5 mr-1" /> {roleFilter ? roleFilter.replace("_", " ") : "Role"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setRoleFilter(null)}>All Roles</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("transport_company")}>Transport Company</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("business")}>Business</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("driver")}>Driver</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground text-xs">
                {statusFilter || "Status"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("suspended")}>Suspended</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No users found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setRoleFilter(null); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      {/* User Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((user, i) => {
          const RoleIcon = roleIcons[user.role] || Users;
          return (
            <div key={user.email} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => setSelectedUser(user)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    {user.verified && (
                      <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-accent flex items-center justify-center">
                        <CheckCircle2 className="h-2.5 w-2.5 text-accent-foreground" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{user.name}</h3>
                    <p className="text-[10px] text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={e => e.stopPropagation()}>
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}>
                      <Eye className="h-3.5 w-3.5 mr-2" /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAction(user, "email"); }}>
                      <Mail className="h-3.5 w-3.5 mr-2" /> Send Email
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {!user.verified && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAction(user, "verify"); }}>
                        <ShieldCheck className="h-3.5 w-3.5 mr-2" /> Verify
                      </DropdownMenuItem>
                    )}
                    {user.status === "active" ? (
                      <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); handleAction(user, "suspend"); }}>
                        <Ban className="h-3.5 w-3.5 mr-2" /> Suspend
                      </DropdownMenuItem>
                    ) : user.status === "suspended" ? (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAction(user, "activate"); }}>
                        <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Reactivate
                      </DropdownMenuItem>
                    ) : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize flex items-center gap-1 ${roleColors[user.role]}`}>
                  <RoleIcon className="h-2.5 w-2.5" />
                  {user.role.replace("_", " ")}
                </span>
                <StatusBadge status={user.status} />
                {!user.verified && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">Unverified</span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold text-sm">{user.orders.toLocaleString()}</p>
                  <p className="text-muted-foreground">Orders</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold text-sm">{user.revenue}</p>
                  <p className="text-muted-foreground">Revenue</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <div className="flex items-center justify-center gap-0.5">
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    <span className="font-bold text-sm">{user.rating}</span>
                  </div>
                  <p className="text-muted-foreground">Rating</p>
                </div>
              </div>

              {(user.drivers.length > 0 || user.trucks.length > 0) && (
                <div className="flex items-center gap-3 mt-2.5 pt-2.5 border-t border-border/20 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {user.drivers.length} drivers</span>
                  <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> {user.trucks.length} trucks</span>
                  <span className="flex items-center gap-1 ml-auto text-accent">
                    <TrendingUp className="h-3 w-3" /> {user.onTimeRate}%
                  </span>
                </div>
              )}

              <div className="mt-2 text-[9px] text-muted-foreground text-right">
                Active {user.lastActive}
              </div>
            </div>
          );
        })}
      </div>

      {/* User Detail Sheet */}
      <Sheet open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        {selectedUser && (
          <CompanyDetailPanel
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            onAction={handleAction}
          />
        )}
      </Sheet>
    </AppLayout>
  );
};

/* ─── Standard Drivers Page (non-admin) ─── */
const StandardDriversPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const allDrivers = [
    { name: "Erik Müller", phone: "+49 170 1234567", license: "CE", truck: "T-045", trip: "Amsterdam → Berlin", rating: 4.8, status: "active", deliveries: 142 },
    { name: "Sophie Martin", phone: "+33 6 12345678", license: "CE", truck: "T-089", trip: "Paris → London", rating: 4.9, status: "in-transit", deliveries: 198 },
    { name: "Carlos Garcia", phone: "+34 612 345678", license: "C", truck: "T-112", trip: "—", rating: 4.5, status: "idle", deliveries: 87 },
    { name: "Luca Romano", phone: "+39 320 1234567", license: "CE", truck: "T-023", trip: "Rome → Milan", rating: 4.7, status: "active", deliveries: 156 },
    { name: "Jan Novák", phone: "+420 777 123456", license: "CE", truck: "T-067", trip: "—", rating: 4.3, status: "idle", deliveries: 63 },
    { name: "Anna Jensen", phone: "+45 20 123456", license: "C", truck: "T-098", trip: "Hamburg → Copenhagen", rating: 4.6, status: "active", deliveries: 121 },
  ];

  const filtered = useMemo(() => {
    return allDrivers.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.name.toLowerCase().includes(q) || d.truck.toLowerCase().includes(q) || d.trip.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const activeCnt = allDrivers.filter(d => d.status === "active" || d.status === "in-transit").length;
  const avgRating = (allDrivers.reduce((sum, d) => sum + d.rating, 0) / allDrivers.length).toFixed(1);

  return (
    <AppLayout title="Drivers" subtitle="Driver profiles and assignments">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total", value: String(allDrivers.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Star, label: "Avg Rating", value: avgRating, color: "text-warning", bg: "bg-warning/10" },
          { icon: Award, label: "Top Driver", value: "SM", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}>
              <Icon className={`h-3.5 w-3.5 ${color}`} />
            </div>
            <p className="text-lg font-bold">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search drivers..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No drivers found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((driver, i) => (
          <div key={driver.name} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {driver.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{driver.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    <span className="text-[10px] font-medium">{driver.rating}</span>
                    <span className="text-[10px] text-muted-foreground">· {driver.deliveries} trips</span>
                  </div>
                </div>
              </div>
              <StatusBadge status={driver.status} />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">License</span><span className="font-medium">{driver.license}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Truck</span><span className="font-mono text-primary">{driver.truck}</span></div>
              {driver.trip !== "—" && (
                <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Trip</span><span className="font-medium">{driver.trip}</span></div>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-border/20">
              <Button variant="outline" size="sm" className="w-full text-xs h-8 border-border/30" onClick={() => toast.success(`Calling ${driver.name}...`, { description: driver.phone })}>
                <Phone className="h-3.5 w-3.5 mr-1" /> Call Driver
              </Button>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

const DriversPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminUsersPage />;
  return <StandardDriversPage />;
};

export default DriversPage;
