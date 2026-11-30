
import Link from "next/link";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Service } from "@/lib/services";
import ServiceDetail from "./ServiceDetail";

export default function ServicesView({
  services,
}: {
  services: Service[];
}) {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.14),transparent_55%)]" />

        <div className="container relative mx-auto px-4 py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-amber-400 sm:text-sm">
              <Sparkles className="h-4 w-4" />
              <span>OUR SERVICES</span>
            </div>

            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              The right care
              <br />
              for every <span className="text-amber-400">vehicle.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-neutral-400 sm:text-base sm:leading-7">
              From a fresh interior to a complete exterior transformation,
              explore our detailing services and find the right care for
              your vehicle.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button
                nativeButton={false}
                render={<Link href="#services" />}
                size="lg"
                className="h-11 gap-2 rounded-lg bg-amber-500 px-5 text-sm font-semibold text-black hover:bg-amber-400"
              >
                Explore services
                <ArrowDown className="h-4 w-4" />
              </Button>

              <span className="text-xs text-neutral-500 sm:text-sm">
                Find the service that suits your vehicle
              </span>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
      </section>

      {/* Services catalogue */}
      <section
        id="services"
        className="scroll-mt-24 bg-background py-12 sm:py-16 lg:py-20"
      >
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

            <p className="text-sm text-muted-foreground">
              {services.length}{" "}
              {services.length === 1 ? "service" : "services"} available
            </p>
          </div>

          {services.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((service, index) => (
                <ServiceDetail
                  key={service.id}
                  service={service}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />

              <h3 className="mt-4 font-semibold">
                No services available
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Please check back later for our available services.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t bg-muted/30 py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-xl bg-neutral-950 px-5 py-10 text-center text-white sm:px-10 sm:py-14">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(245,158,11,0.16),transparent_65%)]" />

            <div className="relative mx-auto max-w-2xl">
              <Sparkles className="mx-auto h-7 w-7 text-amber-400" />

              <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                Ready to give your vehicle some attention?
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-400 sm:text-base">
                Choose your preferred service and schedule your next
                detailing appointment.
              </p>

              <Button
                nativeButton={false}
                render={<Link href="/booking" />}
                size="lg"
                className="mt-7 h-11 gap-2 rounded-lg bg-amber-500 px-6 text-sm font-semibold text-black hover:bg-amber-400"
              >
                Book an appointment
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
