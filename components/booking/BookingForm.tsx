
"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CalendarDays,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import {
  submitBooking,
  toDateKey,
  type BookingOptions,
} from "@/lib/booking";

type Props = {
  options: BookingOptions;
  date: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
};

type Errors = Partial<
  Record<
    "name" | "phone" | "serviceType" | "vehicleType" | "date",
    string
  >
>;

const emptyForm = {
  name: "",
  phone: "",
  serviceType: "",
  vehicleType: "",
  notes: "",
};

export default function BookingForm({
  options,
  date,
  onDateChange,
}: Props) {
  const [form, setForm] = useState(emptyForm);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof emptyForm, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleAddOn = (id: string, checked: boolean) =>
    setAddOns((list) =>
      checked ? [...list, id] : list.filter((x) => x !== id)
    );

  function validate(): Errors {
    const e: Errors = {};

    if (!form.name.trim()) {
      e.name = "Please enter your name.";
    }

    if (form.phone.replace(/\D/g, "").length < 8) {
      e.phone = "Please enter a valid phone number.";
    }

    if (!form.serviceType) {
      e.serviceType = "Please choose a service.";
    }

    if (!form.vehicleType) {
      e.vehicleType = "Please choose your vehicle type.";
    }

    if (!date) {
      e.date = "Please pick a date on the calendar.";
    }

    return e;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = validate();
    setErrors(found);

    if (Object.keys(found).length > 0 || !date) return;

    setSubmitting(true);

    try {
      const result = await submitBooking({
        ...form,
        name: form.name.trim(),
        addOns,
        date: toDateKey(date),
        email: "",
        address: "",
      });

      if (result.ok) {
        setDone(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setForm(emptyForm);
    setAddOns([]);
    setErrors({});
    onDateChange(undefined);
    setDone(false);
  }

  const inputClass =
    "h-11 rounded-lg bg-background shadow-none transition-colors focus-visible:ring-1";

  const labelClass = "text-sm font-medium";

  if (done) {
    return (
      <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardContent className="flex flex-col items-center px-6 py-14 text-center sm:px-10">
          <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-emerald-500/10">
            <CheckCircle2 className="size-8 text-emerald-600" />
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
            Booking submitted
          </p>

          <h2 className="text-2xl font-semibold tracking-tight">
            Request received!
          </h2>

          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Thanks, {form.name.split(" ")[0]}. We've received your
            booking request and will contact you shortly to confirm
            the details.
          </p>

          {date && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border bg-muted/40 px-5 py-3">
              <CalendarDays className="size-5 text-muted-foreground" />

              <div className="text-left">
                <p className="text-xs text-muted-foreground">
                  Preferred date
                </p>
                <p className="text-sm font-medium">
                  {date.toLocaleDateString("en-AU", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          )}

          <Button
            variant="outline"
            onClick={reset}
            className="mt-8 rounded-lg"
          >
            Make another booking
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
      <CardHeader className="border-b bg-muted/20 px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
            <Sparkles className="size-5 text-amber-600" />
          </div>

          <div>
            <CardTitle className="text-xl font-semibold tracking-tight">
              Booking details
            </CardTitle>
            <CardDescription className="mt-1 text-sm">
              Tell us a little about yourself and your vehicle.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-5 py-6 sm:px-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-7">

          {/* Personal information */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold">
                Personal information
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                How can we get in touch with you?
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className={labelClass}>
                  Full name
                </Label>

                <Input
                  id="name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={!!errors.name}
                  className={inputClass}
                />

                {errors.name && (
                  <p className="text-xs text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className={labelClass}>
                  Phone number
                </Label>

                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Your phone number"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  aria-invalid={!!errors.phone}
                  className={inputClass}
                />

                {errors.phone && (
                  <p className="text-xs text-destructive">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Vehicle and service */}
          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="text-sm font-semibold">
                Service information
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Choose the service and vehicle you need help with.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="serviceType" className={labelClass}>
                  Service type
                </Label>

                <Select
                  value={form.serviceType}
                  onValueChange={(v) => set("serviceType", v ?? "")}
                >
                  <SelectTrigger
                    id="serviceType"
                    className={inputClass}
                    aria-invalid={!!errors.serviceType}
                  >
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>

                  <SelectContent>
                    {options.serviceTypes.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.serviceType && (
                  <p className="text-xs text-destructive">
                    {errors.serviceType}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleType" className={labelClass}>
                  Vehicle type
                </Label>

                <Select
                  value={form.vehicleType}
                  onValueChange={(v) => set("vehicleType", v ?? "")}
                >
                  <SelectTrigger
                    id="vehicleType"
                    className={inputClass}
                    aria-invalid={!!errors.vehicleType}
                  >
                    <SelectValue placeholder="Select your vehicle" />
                  </SelectTrigger>

                  <SelectContent>
                    {options.vehicleTypes.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.vehicleType && (
                  <p className="text-xs text-destructive">
                    {errors.vehicleType}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Optional add-ons */}
          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="text-sm font-semibold">
                Additional add-ons
                <span className="ml-2 font-normal text-muted-foreground">
                  (Optional)
                </span>
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Customize your booking with additional services.
              </p>
            </div>

            <fieldset className="grid gap-2 sm:grid-cols-2">
              {options.addOns.map((o) => {
                const checked = addOns.includes(o.id);

                return (
                  <label
                    key={o.id}
                    htmlFor={`addon-${o.id}`}
                    className={`
                      flex cursor-pointer items-center gap-3
                      rounded-xl border p-3.5 transition-all
                      ${
                        checked
                          ? "border-foreground/40 bg-muted/60"
                          : "border-border/70 hover:border-foreground/25 hover:bg-muted/30"
                      }
                    `}
                  >
                    <Checkbox
                      id={`addon-${o.id}`}
                      checked={checked}
                      onCheckedChange={(value) =>
                        toggleAddOn(o.id, value === true)
                      }
                    />

                    <span className="text-sm font-medium">
                      {o.label}
                    </span>
                  </label>
                );
              })}
            </fieldset>
          </section>

          {/* Preferred date */}
          <section className="space-y-3 border-t pt-6">
            <div>
              <h3 className="text-sm font-semibold">
                Preferred date
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Your selected date from the availability calendar.
              </p>
            </div>

            <div className="relative">
              <CalendarDays className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="date"
                readOnly
                value={
                  date
                    ? date.toLocaleDateString("en-AU", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : ""
                }
                placeholder="Select a date from the calendar"
                aria-invalid={!!errors.date}
                className={`${inputClass} pl-10 ${date ? "font-medium" : ""}`}
              />
            </div>

            {errors.date && (
              <p className="text-xs text-destructive">
                {errors.date}
              </p>
            )}
          </section>

          {/* Additional notes */}
          <section className="space-y-3 border-t pt-6">
            <div>
              <h3 className="text-sm font-semibold">
                Additional notes
                <span className="ml-2 font-normal text-muted-foreground">
                  (Optional)
                </span>
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Anything else we should know before your booking?
              </p>
            </div>

            <Textarea
              id="notes"
              rows={4}
              placeholder="Address, parking instructions, or anything we should know about your vehicle..."
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              className="min-h-24 resize-y rounded-lg bg-background shadow-none"
            />
          </section>

          {/* Submit */}
          <div className="border-t pt-6">
            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="
                h-12 w-full rounded-lg bg-amber-500
                font-semibold text-black shadow-sm
                transition-colors hover:bg-amber-400
              "
            >
              {submitting ? (
                "Sending request..."
              ) : (
                <>
                  Request booking
                  <ArrowRight className="ml-2 size-4" />
                </>
              )}
            </Button>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Your booking is not confirmed until we contact you.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
