// lib/catalogue.ts
// One request to /catalogue/options/, normalised once, shared by every consumer.
import { api } from "./api";
import type { BookingOptions } from "./booking";
 
// ── Normalised types ────────────────────────────────────────────────────
export type VehicleType = { id: string; name: string };
 
export type ServicePrice = {
  vehicleTypeId: string;
  vehicleType: string; // display name, e.g. "SUV"
  amount: number; // final price after discount
  originalAmount: number;
};
 
export type CatalogueService = {
  id: string;
  name: string;
  summary: string;
  image: string | null;
  imageAlt: string;
  slotsRequired: 1 | 2; // 2 = full day
  priceOnRequest: boolean;
  discountPercent: number;
  inclusions: string[];
  prices: ServicePrice[];
};
 
export type AddOn = {
  id: string;
  name: string;
  price: number; // final price after discount
  originalPrice: number;
  discountPercent: number;
};
 
export type Catalogue = {
  services: CatalogueService[];
  vehicleTypes: VehicleType[];
  addOns: AddOn[];
};
 
// ── Raw API shape ───────────────────────────────────────────────────────
type ApiCatalogue = {
  service_types: {
    id: number;
    name: string;
    summary: string;
    image: string | null;
    image_alt: string;
    slots_required: 1 | 2;
    price_on_request: boolean;
    discount_percent: string;
    inclusions: string[];
    prices: { vehicle_type: number; price: string; final_price: string }[];
  }[];
  vehicle_types: { id: number; name: string }[];
  addons: { id: number; name: string; price: string; final_price: string; discount_percent: string }[];
};
 
function normalise(raw: ApiCatalogue): Catalogue {
  const vehicleTypes = raw.vehicle_types.map((v) => ({ id: String(v.id), name: v.name }));
  const vehicleName = new Map(vehicleTypes.map((v) => [v.id, v.name]));
 
  return {
    vehicleTypes,
    services: raw.service_types.map((s) => ({
      id: String(s.id),
      name: s.name,
      summary: s.summary,
      image: s.image,
      imageAlt: s.image_alt || s.name,
      slotsRequired: s.slots_required,
      priceOnRequest: s.price_on_request,
      discountPercent: Number(s.discount_percent),
      inclusions: s.inclusions,
      prices: s.price_on_request
        ? []
        : s.prices.map((p) => ({
            vehicleTypeId: String(p.vehicle_type),
            vehicleType: vehicleName.get(String(p.vehicle_type)) ?? "Vehicle",
            amount: Number(p.final_price),
            originalAmount: Number(p.price),
          })),
    })),
    addOns: raw.addons.map((a) => ({
      id: String(a.id),
      name: a.name,
      price: Number(a.final_price),
      originalPrice: Number(a.price),
      discountPercent: Number(a.discount_percent),
    })),
  };
}
 
// ── Fetch with a shared cache ───────────────────────────────────────────
// Every component that calls this gets the same in-flight or finished request.
let cached: Promise<Catalogue> | null = null;
 
export function getCatalogue(force = false): Promise<Catalogue> {
  if (!cached || force) {
    cached = api
      .get<ApiCatalogue>("/catalogue/options/")
      .then((r) => normalise(r.data))
      .catch((err) => {
        cached = null; // let the next call retry
        throw err;
      });
  }
  return cached;
}
 
// ── Adapter for the booking form (keeps BookingWorkspace unchanged) ─────
export function toBookingOptions(c: Catalogue): BookingOptions {
  return {
    serviceTypes: c.services.map((s) => ({
      id: s.id,
      label: s.name,
      summary: s.summary,
      inclusions: s.inclusions,
      priceOnRequest: s.priceOnRequest,
      slotsRequired: s.slotsRequired,
      prices: Object.fromEntries(s.prices.map((p) => [p.vehicleTypeId, p.amount])),
    })),
    vehicleTypes: c.vehicleTypes.map((v) => ({ id: v.id, label: v.name })),
    addOns: c.addOns.map((a) => ({ id: a.id, label: a.name, price: a.price })),
  };
}
 