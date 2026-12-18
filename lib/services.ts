// lib/services.ts
// Adapter for the services pages. Same exports as before, now fed by the shared catalogue.
import FallbackImage from "@/public/images/heroImage.jpg";
import { getCatalogue, type Catalogue, type CatalogueService, type ServicePrice } from "@/lib/catalogue";

export type { ServicePrice };

export type Service = {
  id: string;
  title: string;
  tagline: string;
  overview: string;
  image: string;
  imageAlt: string;
  description: string[]; // first three inclusions, for cards
  included: string[];
  duration: string;
  slotsRequired: 1 | 2;
  priceOnRequest: boolean;
  discountPercent: number;
  prices: ServicePrice[];
};

const durationLabel = (slots: 1 | 2) => (slots === 2 ? "Full day" : "Half day (morning or afternoon)");

export function toService(s: CatalogueService): Service {
  return {
    id: s.id,
    title: s.name,
    tagline: s.summary,
    overview: s.summary,
    image: s.image ?? FallbackImage.src,
    imageAlt: s.imageAlt,
    description: s.inclusions.slice(0, 3),
    included: s.inclusions,
    duration: durationLabel(s.slotsRequired),
    slotsRequired: s.slotsRequired,
    priceOnRequest: s.priceOnRequest,
    discountPercent: s.discountPercent,
    prices: s.prices,
  };
}

export const toServices = (c: Catalogue) => c.services.map(toService);

// The signal is kept so existing callers still compile; the request itself is shared,
// so callers just ignore the result once they unmount.
export async function getServices(_signal?: AbortSignal): Promise<Service[]> {
  return toServices(await getCatalogue());
}

export async function getService(id: string): Promise<Service | undefined> {
  return (await getServices()).find((s) => s.id === id);
}