import FallbackImage from "@/public/images/heroImage.jpg";
import { api } from "./api";

export type ServicePrice = { vehicleType: string; amount: number };

export type Service = {
  id: string;
  title: string;
  tagline: string;
  overview: string;
  image: string;
  imageAlt: string;
  description: string[];
  included: string[];
  duration: string;
  priceOnRequest: boolean;
  prices: ServicePrice[];
};

type ApiService = {
  id: number;
  name: string;
  summary: string;
  image: string | null;
  image_alt: string;
  slots_required: 1 | 2;
  price_on_request: boolean;
  inclusions: string[];
  prices: { vehicle_type: string; price: string }[];
};

function durationLabel(slots: 1 | 2): string {
  return slots === 2 ? "Full day" : "Half day (morning or afternoon)";
}

function mapService(s: ApiService): Service {
  return {
    id: String(s.id),
    title: s.name,
    tagline: s.summary,
    overview: s.summary,
    image: s.image ?? FallbackImage.src,
    imageAlt: s.image_alt || s.name,
    description: s.inclusions.slice(0, 3),
    included: s.inclusions,
    duration: durationLabel(s.slots_required),
    priceOnRequest: s.price_on_request,
    prices: s.price_on_request
      ? []
      : s.prices.map((p) => ({ vehicleType: p.vehicle_type, amount: Number(p.price) })),
  };
}

export async function getServices(signal?: AbortSignal): Promise<Service[]> {
  const { data } = await api.get<ApiService[]>("/catalogue/services/", { signal });
  return data.map(mapService);
}