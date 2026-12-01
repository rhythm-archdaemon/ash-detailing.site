"use client";

import { useEffect, useState } from "react";
import ServiceCard from "./ServiceCard";
import { getServices, type Service } from "@/lib/services";

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    getServices(controller.signal)
      .then((data) => {
        setServices(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="container mx-auto px-4 py-20">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Our Services
        </h2>
        <p className="mt-3 text-muted-foreground">
          Choose the detail that suits your vehicle. We bring everything to you.
        </p>
      </div>

      {status === "loading" && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-[5px] bg-muted"
            />
          ))}
        </div>
      )}

      {status === "error" && (
        <p className="text-center text-muted-foreground">
          We couldn't load our services right now. Please try again shortly.
        </p>
      )}

      {status === "ready" && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </section>
  );
}