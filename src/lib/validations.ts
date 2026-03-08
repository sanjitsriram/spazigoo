import { z } from "zod";

// Shared string helpers
const trimmedString = (max = 255) => z.string().trim().max(max);
const requiredString = (label: string, max = 255) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} must be under ${max} chars`);
const optionalString = (max = 255) => trimmedString(max).optional().or(z.literal(""));
const positiveNumber = (label: string, max = 999999) =>
  z.coerce.number({ invalid_type_error: `${label} must be a number` }).min(0, `${label} cannot be negative`).max(max, `${label} exceeds maximum`);
const optionalPositiveNumber = (label: string, max = 999999) =>
  z.union([z.literal(""), z.coerce.number().min(0, `${label} cannot be negative`).max(max)]).optional();

// ── Driver ──
export const driverSchema = z.object({
  full_name: requiredString("Name", 100),
  email: z.union([z.literal(""), z.string().trim().email("Invalid email")]).optional(),
  phone: optionalString(30),
  license_type: z.string().min(1, "License type required"),
  license_expiry: optionalString(),
  adr_certified: z.boolean(),
  cpc_expiry: optionalString(),
  medical_expiry: optionalString(),
  notes: optionalString(1000),
});
export type DriverFormData = z.infer<typeof driverSchema>;

// ── Truck ──
export const truckSchema = z.object({
  plate_number: requiredString("Plate number", 20),
  model: requiredString("Model", 100),
  year: z.union([z.literal(""), z.coerce.number().int().min(1970).max(2030)]).optional(),
  truck_type: z.string().min(1),
  capacity_kg: optionalPositiveNumber("Capacity (kg)", 200000),
  capacity_cbm: optionalPositiveNumber("Capacity (m³)", 500),
  fuel_type: z.string().min(1),
  mileage: optionalPositiveNumber("Mileage", 9999999),
  insurance_expiry: optionalString(),
  next_service_date: optionalString(),
  assigned_driver_id: optionalString(),
  notes: optionalString(1000),
});
export type TruckFormData = z.infer<typeof truckSchema>;

// ── Load ──
export const loadSchema = z.object({
  pickup_city: requiredString("Pickup city", 100),
  delivery_city: requiredString("Delivery city", 100),
  pickup_date: requiredString("Pickup date"),
  cargo_description: requiredString("Cargo description", 500),
  customer_name: optionalString(100),
  customer_company: optionalString(100),
  customer_phone: optionalString(30),
  customer_email: z.union([z.literal(""), z.string().trim().email("Invalid email")]).optional(),
  reference_number: optionalString(50),
  pickup_address: optionalString(200),
  pickup_time_start: optionalString(),
  pickup_time_end: optionalString(),
  pickup_contact_name: optionalString(100),
  pickup_contact_phone: optionalString(30),
  pickup_notes: optionalString(500),
  delivery_address: optionalString(200),
  delivery_date: optionalString(),
  delivery_time_start: optionalString(),
  delivery_time_end: optionalString(),
  delivery_contact_name: optionalString(100),
  delivery_contact_phone: optionalString(30),
  delivery_notes: optionalString(500),
  commodity_type: optionalString(),
  weight_kg: optionalPositiveNumber("Weight", 200000),
  volume_cbm: optionalPositiveNumber("Volume", 500),
  pallet_count: optionalPositiveNumber("Pallets", 200),
  piece_count: optionalPositiveNumber("Pieces", 10000),
  is_hazmat: z.boolean().optional(),
  hazmat_class: optionalString(),
  is_fragile: z.boolean().optional(),
  is_stackable: z.boolean().optional(),
  temperature_controlled: z.boolean().optional(),
  temp_min: z.union([z.literal(""), z.coerce.number().min(-50).max(50)]).optional(),
  temp_max: z.union([z.literal(""), z.coerce.number().min(-50).max(50)]).optional(),
  requires_adr: z.boolean().optional(),
  truck_id: optionalString(),
  driver_id: optionalString(),
  rate: optionalPositiveNumber("Rate", 999999),
  rate_currency: optionalString(),
  payment_terms: optionalString(),
  bol_number: optionalString(50),
  driver_instructions: optionalString(1000),
});
export type LoadFormData = z.infer<typeof loadSchema>;

// ── Free Space ──
export const freeSpaceSchema = z.object({
  origin_city: requiredString("Origin city", 100),
  destination_city: requiredString("Destination city", 100),
  departure_date: requiredString("Departure date"),
  total_capacity_kg: optionalPositiveNumber("Total capacity (kg)", 200000),
  total_capacity_cbm: optionalPositiveNumber("Total capacity (m³)", 500),
  used_capacity_kg: optionalPositiveNumber("Used capacity (kg)", 200000),
  used_capacity_cbm: optionalPositiveNumber("Used capacity (m³)", 500),
  price_flat: optionalPositiveNumber("Flat price", 999999),
  price_per_kg: optionalPositiveNumber("Price/kg", 9999),
});

// ── Booking ──
export const bookingSchema = z.object({
  cargo: requiredString("Cargo description", 500),
  weight: optionalPositiveNumber("Weight", 100000),
  volume: optionalPositiveNumber("Volume", 200),
  pallets: optionalPositiveNumber("Pallets", 100),
  pickupCity: requiredString("Pickup city", 100),
  deliveryCity: requiredString("Delivery city", 100),
  notes: optionalString(1000),
});
export type BookingFormData = z.infer<typeof bookingSchema>;

// ── Review ──
export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Rating required").max(5),
  comment: optionalString(1000),
});

// ── Profile ──
export const profileNameSchema = z.object({
  full_name: requiredString("Name", 100),
});

// Helper to validate and return errors
export function validateForm<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);
  if (result.success) return { success: true, data: result.data };
  const firstError = result.error.errors[0];
  return { success: false, error: firstError?.message || "Validation failed" };
}
