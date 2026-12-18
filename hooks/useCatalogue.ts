// hooks/useCatalogue.ts
"use client";
 
import { useCallback, useEffect, useMemo, useState } from "react";
import { getCatalogue, toBookingOptions, type Catalogue } from "@/lib/catalogue";
import { Service, toServices } from "@/lib/services";
 
type Status = "loading" | "ready" | "error";
 
/** The whole catalogue. All hooks below share one network request. */
export function useCatalogue() {
  const [data, setData] = useState<Catalogue | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
 
  useEffect(() => {
    let live = true;
    setStatus("loading");
    getCatalogue(attempt > 0)
      .then((c) => live && (setData(c), setStatus("ready")))
      .catch(() => live && setStatus("error"));
    return () => {
      live = false;
    };
  }, [attempt]);
 
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, status, reload };
}
 
/** Services as display objects (cards, detail pages). */
export function useServices() {
  const { data, status, reload } = useCatalogue();
  const services = useMemo(() => (data ? toServices(data) : []), [data]);
  return { services, status, reload };
}
 
/** One service by id, or undefined. */
export function useService(id: string) {
  const { services, status, reload } = useServices();
  return { service: services.find((s:Service) => s.id === id), status, reload };
}
 
export function useAddOns() {
  const { data, status, reload } = useCatalogue();
  return { addOns: data?.addOns ?? [], status, reload };
}
 
export function useVehicleTypes() {
  const { data, status, reload } = useCatalogue();
  return { vehicleTypes: data?.vehicleTypes ?? [], status, reload };
}
 
/** Everything the booking form needs, in the shape BookingWorkspace already expects. */
export function useBookingOptions() {
  const { data, status, reload } = useCatalogue();
  const options = useMemo(() => (data ? toBookingOptions(data) : null), [data]);
  return { options, status, reload };
}
 