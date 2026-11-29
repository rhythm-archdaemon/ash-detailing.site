// lib/booking.ts
import axios from "axios";
import { api } from "./api";

// ── Types ───────────────────────────────────────────────────────────────

export type Option = { id: string; label: string };

export type AddOnOption = Option & { price: number };

export type Slot = "MORNING" | "AFTERNOON";
export const SLOT_LABELS: Record<Slot, string> = { MORNING: "Morning", AFTERNOON: "Afternoon" };

const SLOTS: Slot[] = ["MORNING", "AFTERNOON"];

export type BookingOptions = {
  serviceTypes: ServiceOption[];
  addOns: AddOnOption[];
  vehicleTypes: Option[];
};

export type ServiceOption = Option & {
  summary: string;
  inclusions: string[];
  priceOnRequest: boolean;
  slotsRequired: 1 | 2; // 2 = full-day service
  prices: Record<string, number>;
};

// Only dates with at least one confirmed slot appear here; every other date is fully free.
export type Availability = { taken: Record<string, Slot[]> };

export type BookingRequest = {
  name: string;
  email: string;
  phone: string;
  address: string;
  serviceType: string;
  addOns: string[];
  vehicleType: string;
  date: string; // YYYY-MM-DD
  slot?: Slot; // required for single-slot services, ignored for full-day ones
  notes: string;
};

export type FieldErrors = Partial<Record<keyof BookingRequest | "form", string>>;

export type SubmitResult =
  | { ok: true; reference: string; totalPrice: number | null }
  | { ok: false; message: string; fieldErrors: FieldErrors };

// ── Local-time helpers ──────────────────────────────────────────────────

export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

export const fromDateKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const toMonthKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

// ── API response shapes (what Django sends) ─────────────────────────────

type ApiOptions = {
  service_types: {
    id: number;
    name: string;
    summary: string;
    price_on_request: boolean;
    inclusions: string[];
    prices: { vehicle_type: number; price: string }[];
  }[];
  vehicle_types: { id: number; name: string }[];
  addons: { id: number; name: string; price: string }[];
};

type ApiCreated = {
  reference: string;
  status: string;
  total_price: string | null;
};

// ── Options ─────────────────────────────────────────────────────────────

export async function getBookingOptions(): Promise<BookingOptions> {
  const { data } = await api.get<ApiOptions>("/booking/options/");

  return {
    serviceTypes: data.service_types.map((s) => ({
      id: String(s.id),
      label: s.name,
      summary: s.summary,
      inclusions: s.inclusions,
      priceOnRequest: s.price_on_request,
      slotsRequired: 1 || 2,
      prices: Object.fromEntries(
        s.prices.map((p) => [String(p.vehicle_type), Number(p.price)])
      ),
    })),
    vehicleTypes: data.vehicle_types.map((v) => ({
      id: String(v.id),
      label: v.name,
    })),
    addOns: data.addons.map((a) => ({
      id: String(a.id),
      label: a.name,
      price: Number(a.price),
    })),
  };
}

// ── Availability ────────────────────────────────────────────────────────
// The API returns only CONFIRMED (booked) dates. Pending requests don't
// block a date, so every other future date is available. To keep the
// existing calendar working unchanged, we rebuild the `available` list here.

export const MIN_ADVANCE_DAYS = 1; // keep in sync with MIN_ADVANCE_DAYS on the backend
export const AVAILABILITY_MONTHS_AHEAD = 3; // keep in sync with AVAILABILITY_MONTHS_AHEAD on the backend

export async function getAvailability(from?: Date, monthsAhead = AVAILABILITY_MONTHS_AHEAD): Promise<Availability> {
  const base = from ?? new Date();
  const months = Array.from({ length: monthsAhead + 1 }, (_, i) =>
    toMonthKey(new Date(base.getFullYear(), base.getMonth() + i, 1))
  );
  const responses = await Promise.all(
    months.map((month) =>
      api.get<{ taken: Record<string, Slot[]> }>("/booking/availability/", { params: { month } })
    )
  );
  return { taken: Object.assign({}, ...responses.map((r) => r.data.taken)) };
}

// Slots still free on a date
export function freeSlots(dateKey: string, availability: Availability): Slot[] {
  const taken = availability.taken[dateKey] ?? [];
  return SLOTS.filter((s) => !taken.includes(s));
}

// A date works if enough slots are free for the chosen service (2 for full-day services)
export function isDateBookable(
  dateKey: string,
  service: ServiceOption | undefined,
  availability: Availability
): boolean {
  return freeSlots(dateKey, availability).length >= (service?.slotsRequired ?? 1);
}

// ── Submit ──────────────────────────────────────────────────────────────

const FIELD_MAP: Record<string, keyof BookingRequest | "form"> = {
  customer_name: "name",
  customer_email: "email",
  customer_phone: "phone",
  address: "address",
  service_type: "serviceType",
  vehicle_type: "vehicleType",
  addons: "addOns",
  date: "date",
  slot: "slot",
  notes: "notes",
  non_field_errors: "form",
  detail: "form",
};

function toMessage(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(toMessage).filter(Boolean).join(" ");
  if (value && typeof value === "object") {
    return Object.values(value).map(toMessage).filter(Boolean).join(" ");
  }
  return "";
}

function describeError(err: unknown): { message: string; fieldErrors: FieldErrors } {
  if (!axios.isAxiosError(err)) {
    return { message: "Something went wrong. Please try again.", fieldErrors: {} };
  }
  if (!err.response) {
    return {
      message: "We couldn't reach the server. Check your connection and try again.",
      fieldErrors: {},
    };
  }
  if (err.response.status === 429) {
    return {
      message: "Too many requests. Please wait a little and try again.",
      fieldErrors: {},
    };
  }
  if (err.response.status === 400 && err.response.data && typeof err.response.data === "object") {
    const fieldErrors: FieldErrors = {};
    for (const [key, value] of Object.entries(err.response.data)) {
      const field = FIELD_MAP[key] ?? "form";
      const text = toMessage(value);
      if (text) fieldErrors[field] = fieldErrors[field] ? `${fieldErrors[field]} ${text}` : text;
    }
    return { message: "Please check the highlighted fields.", fieldErrors };
  }
  return { message: "Something went wrong on our side. Please try again.", fieldErrors: {} };
}

export async function submitBooking(request: BookingRequest): Promise<SubmitResult> {
  try {
    const { data } = await api.post<ApiCreated>("/booking/", {
      date: request.date,
      slot: request.slot,
      customer_name: request.name,
      customer_email: request.email,
      customer_phone: request.phone,
      address: request.address,
      service_type: Number(request.serviceType),
      vehicle_type: Number(request.vehicleType),
      addons: request.addOns.map(Number),
      notes: request.notes,
    });
    return {
      ok: true,
      reference: data.reference,
      totalPrice: data.total_price === null ? null : Number(data.total_price),
    };
  } catch (err) {
    return { ok: false, ...describeError(err) };
  }
}