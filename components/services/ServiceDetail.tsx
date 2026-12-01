import Image from "next/image";
import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import type { Service } from "@/lib/services";

const formatPrice = (n: number) => `$${n.toLocaleString()}`;

export default function ServiceDetail({
  service,
}: {
  service: Service | null | undefined;
  index?: number;
}) {
  // Server down / no data: show an error card instead of crashing
  if (!service) {
    return (
      <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-xl border-border/70 bg-card py-0 shadow-sm">
        <CardContent className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          <h3 className="text-lg font-semibold tracking-tight">
            Service unavailable
          </h3>
          <p className="max-w-xs text-sm text-muted-foreground">
            We couldn&apos;t load this service right now. Please try again
            shortly, or contact us directly to book.
          </p>
        </CardContent>
        <CardFooter className="border-t border-border/70 p-4 sm:px-5">
          <Button
            nativeButton={false}
            render={<Link href="/booking" />}
            variant="outline"
            className="h-10 w-full gap-2 rounded-lg text-sm font-semibold"
          >
            Go to booking
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const {
    title,
    tagline,
    overview,
    image,
    imageAlt,
    included = [],
    duration,
    priceOnRequest,
    prices = [],
  } = service;

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-xl border-border/70 bg-card py-0 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/40 hover:shadow-md">
      {/* Service image */}
      <div className="relative aspect-[16/8] overflow-hidden bg-muted">
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="absolute bottom-3 left-3">
          <Badge className="border-white/20 bg-black/50 text-white backdrop-blur-md hover:bg-black/60">
            <Clock className="mr-1.5 h-3 w-3" />
            {duration}
          </Badge>
        </div>
      </div>

      {/* Service information */}
      <CardContent className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
            {title}
          </h3>

          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
            {tagline}
          </p>

          <p className="pt-1 text-sm leading-5 text-muted-foreground">
            {overview}
          </p>
        </div>

        {/* What's included */}
        <div className="mt-4 border-t border-border/70 pt-4">
          <h4 className="text-sm font-semibold">
            What&apos;s included
          </h4>

          <ul className="mt-2.5 grid gap-x-3 gap-y-1.5 sm:grid-cols-2">
            {included.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pricing */}
        <div className="mt-4 rounded-lg bg-muted/50 p-3">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">
              {priceOnRequest ? "Pricing" : "Prices"}
            </h4>
            {!priceOnRequest && prices.length > 0 && (
              <span className="text-[11px] text-muted-foreground">
                By vehicle type
              </span>
            )}
          </div>

          {priceOnRequest ? (
            <p className="rounded-md border border-border/60 bg-background p-2.5 text-sm text-muted-foreground">
              Price on request. We&apos;ll quote you after we hear about your vehicle.
            </p>
          ) : prices.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
              {prices.map(({ vehicleType, amount }) => (
                <div
                  key={vehicleType}
                  className="rounded-md border border-border/60 bg-background p-2.5"
                >
                  <p className="text-xs text-muted-foreground">{vehicleType}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    {formatPrice(amount)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Contact us for pricing.
            </p>
          )}
        </div>
      </CardContent>

      {/* Booking action */}
      <CardFooter className="border-t border-border/70 p-4 sm:px-5">
        <Button
          nativeButton={false}
          render={<Link href="/booking" />}
          className="h-10 w-full gap-2 rounded-lg bg-amber-500 text-sm font-semibold text-black hover:bg-amber-400"
        >
          Book this service
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}