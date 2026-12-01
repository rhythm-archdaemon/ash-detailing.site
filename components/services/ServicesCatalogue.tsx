"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getServices, type Service } from "@/lib/services";
import ServiceDetail from "./ServiceDetail";

type Status = "loading" | "ready" | "error";

export default function ServicesCatalogue() {
  const [services, setServices] = useState<Service[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");

    getServices(controller.signal)
      .then((data) => {
        setServices(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return (
    <div className="container mx-auto px-4">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-amber-600 dark:text-amber-400 sm:text-sm">
            WHAT WE OFFER
          </p>

          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Explore our detailing services
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            Choose from our range of detailing services. Each service
            is designed to give your vehicle the attention it deserves.
          </p>
        </div>

        {status === "ready" && (
          <p className="text-sm text-muted-foreground">
            {services.length}{" "}
            {services.length === 1 ? "service" : "services"} available
          </p>
        )}
      </div>

      {status === "loading" && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="rounded-xl border border-dashed p-10 text-center"
        >
          <AlertCircle className="mx-auto h-8 w-8 text-amber-600 dark:text-amber-400" />

          <h3 className="mt-4 font-semibold">Services unavailable</h3>

          <p className="mt-2 text-sm text-muted-foreground">
            We couldn&apos;t load our services right now. Please try again, or
            contact us directly to book.
          </p>

          <Button onClick={retry} variant="outline" className="mt-5 gap-2">
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
        </div>
      )}

      {status === "ready" && services.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service, index) => (
            <ServiceDetail
              key={service.id}
              service={service}
              index={index}
            />
          ))}
        </div>
      )}

      {status === "ready" && services.length === 0 && (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />

          <h3 className="mt-4 font-semibold">No services available</h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Please check back later for our available services.
          </p>
        </div>
      )}
    </div>
  );
}