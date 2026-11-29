"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import AvailabilityCalendar from "@/components/booking/AvailabilityCalendar";
import {
  fromDateKey,
  getAvailability,
  getBookingOptions,
  submitBooking,
  type Availability,
  type BookingOptions,
  type BookingRequest,
  type FieldErrors,
} from "@/lib/booking";

/* ───────── Settings ───────── */
const CURRENCY = "AUD";
// Whole dollars show as $120, amounts with cents show as $120.50
const money = (n: number) =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: Math.round(n * 100) % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
const longDate = (key: string) =>
  fromDateKey(key).toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const EMPTY_FORM: BookingRequest = {
  name: "", email: "", phone: "", address: "",
  serviceType: "", addOns: [], vehicleType: "", date: "", notes: "",
};

// The order errors are checked in, which is also the order focus jumps to the first problem.
const FIELD_ORDER: (keyof BookingRequest | "form")[] = [
  "vehicleType", "serviceType", "addOns", "date", "name", "email", "phone", "address", "notes", "form",
];

function validate(f: BookingRequest): FieldErrors {
  const e: FieldErrors = {};
  if (!f.vehicleType) e.vehicleType = "Choose your vehicle type.";
  if (!f.serviceType) e.serviceType = "Choose a service.";
  if (!f.date) e.date = "Pick a date on the calendar.";
  if (f.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (f.phone.replace(/\D/g, "").length < 8) e.phone = "Enter a valid phone number.";
  if (f.address.trim().length < 5) e.address = "Enter the address where we should meet your vehicle.";
  return e;
}

function focusFirst(errs: FieldErrors) {
  const key = FIELD_ORDER.find((k) => errs[k]);
  if (!key) return;
  requestAnimationFrame(() => {
    const el = document.getElementById(`field-${key}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const target = el.matches("input,select,textarea") ? el : el.querySelector<HTMLElement>("input,button,textarea,select");
    (target ?? el).focus({ preventScroll: true });
  });
}

/* ───────── Small building blocks ───────── */
const inputClass =
  "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";
const choiceClass =
  "cursor-pointer border border-border bg-background transition-colors hover:border-primary has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring";

function Section({ id, title, hint, error, children }: { id: string; title: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <section className="border border-border bg-card p-5 sm:p-6">
      <fieldset id={id} className="min-w-0" aria-describedby={error ? `${id}-error` : undefined}>
        <legend className="mb-1 text-xl font-bold">{title}</legend>
        {hint && <p className="mb-4 text-sm text-muted-foreground">{hint}</p>}
        {!hint && <div className="mb-3" />}
        {children}
        {error && <p id={`${id}-error`} className="mt-3 text-sm text-destructive">{error}</p>}
      </fieldset>
    </section>
  );
}

type TextFieldProps = {
  name: keyof BookingRequest; label: string; value: string; error?: string; onChange: (v: string) => void;
  optional?: boolean; multiline?: boolean; type?: string; autoComplete?: string; placeholder?: string;
  inputMode?: "text" | "tel" | "email";
};

function TextField({ name, label, value, error, onChange, optional, multiline, type = "text", autoComplete, placeholder, inputMode }: TextFieldProps) {
  const id = `field-${name}`;
  const shared = { id, name, value, placeholder, "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : undefined };
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} className={`${inputClass} resize-y`} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} autoComplete={autoComplete} className={inputClass} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && <p id={`${id}-error`} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

/* ───────── The booking form ───────── */
type Confirmation = { reference: string; totalPrice: number | null; date: string; service: string; email: string };

export default function BookingWorkspace() {
  const preset = useSearchParams().get("service") ?? ""; // from /booking?service=full-detail (id or name)

  const [options, setOptions] = useState<BookingOptions | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState<BookingRequest>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Confirmation | null>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async () => {
    try {
      const [opts, avail] = await Promise.all([getBookingOptions(), getAvailability()]);
      setOptions(opts);
      setAvailability(avail);
      const match = opts.serviceTypes.find((s) => s.id === preset || slugify(s.label) === preset);
      if (match) setForm((f) => (f.serviceType ? f : { ...f, serviceType: match.id }));
    } catch {
      setLoadError("We couldn't load the booking options. Please check your connection and try again.");
    }
  }, [preset]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (done) doneHeading.current?.focus(); }, [done]);

  const refreshAvailability = useCallback(async () => {
    try { setAvailability(await getAvailability()); } catch { /* keep showing the old calendar */ }
  }, []);

  // Update one field and clear any error that was showing for it.
  const set = <K extends keyof BookingRequest>(key: K, value: BookingRequest[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!(key in e) && !e.form) return e;
      const next = { ...e };
      delete next[key];
      delete next.form;
      return next;
    });
    setFormError("");
  };
  const toggleAddOn = (id: string) =>
    set("addOns", form.addOns.includes(id) ? form.addOns.filter((x) => x !== id) : [...form.addOns, id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    const problems = validate(form);
    if (Object.keys(problems).length) {
      setErrors(problems);
      setFormError("Please check the highlighted fields.");
      focusFirst(problems);
      return;
    }

    setSubmitting(true);
    setErrors({});
    setFormError("");
    const result = await submitBooking({
      ...form,
      name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
      address: form.address.trim(), notes: form.notes.trim(),
    });
    setSubmitting(false);

    if (result.ok) {
      setDone({
        reference: result.reference,
        totalPrice: result.totalPrice,
        date: form.date,
        service: options?.serviceTypes.find((s) => s.id === form.serviceType)?.label ?? "",
        email: form.email.trim(),
      });
      setForm(EMPTY_FORM);
      void refreshAvailability(); // the date they just took should now show as booked
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setErrors(result.fieldErrors);
    setFormError(result.fieldErrors.form ?? result.message);
    if (result.fieldErrors.date) {
      setForm((f) => ({ ...f, date: "" })); // that date is no longer free, so make them pick again
      void refreshAvailability();
    }
    focusFirst({ ...result.fieldErrors, form: result.fieldErrors.form ?? result.message });
  }

  /* ── States before the form ── */
  if (loadError && !options) {
    return (
      <div role="alert" className="border border-destructive bg-card p-6">
        <p className="mb-4 text-lg">{loadError}</p>
        <Button onClick={() => { setLoadError(""); void load(); }}>Try again</Button>
      </div>
    );
  }
  if (!options) {
    return <div className="h-64 animate-pulse bg-muted" aria-busy="true" aria-label="Loading booking options" />;
  }

  if (done) {
    return (
      <div className="mx-auto max-w-2xl border border-border bg-card p-8 text-center">
        <h2 ref={doneHeading} tabIndex={-1} className="text-3xl font-bold outline-none">Booking request received</h2>
        <p className="mt-4 text-lg">Your reference is</p>
        <p className="my-2 font-mono text-3xl font-bold tracking-wider">{done.reference}</p>
        <p className="text-muted-foreground">
          {done.service} on {longDate(done.date)}.{" "}
          {done.totalPrice !== null ? `Total: ${money(done.totalPrice)}.` : "We'll confirm the price with you."}
        </p>
        <p className="mt-4 text-muted-foreground">We'll confirm your booking by email at {done.email} or by phone. Keep your reference handy.</p>
        <Button className="mt-8" onClick={() => { setDone(null); void refreshAvailability(); }}>Make another booking</Button>
      </div>
    );
  }

  /* ── Derived values for the summary ── */
  const service = options.serviceTypes.find((s) => s.id === form.serviceType);
  const vehicle = options.vehicleTypes.find((v) => v.id === form.vehicleType);
  const addOnItems = options.addOns.filter((a) => form.addOns.includes(a.id));
  const addOnTotal = addOnItems.reduce((sum, a) => sum + a.price, 0);
  const servicePrice = service && !service.priceOnRequest && form.vehicleType ? service.prices[form.vehicleType] : undefined;

  let totalText = "-";
  let totalNote = "Choose a service to see pricing.";
  if (service) {
    if (service.priceOnRequest) {
      totalText = "On request";
      totalNote = addOnTotal > 0 ? `Plus ${money(addOnTotal)} for add-ons. We'll confirm the full price.` : "We'll confirm the price after reviewing your request.";
    } else if (!form.vehicleType) {
      totalNote = "Choose a vehicle type to see the price.";
    } else if (servicePrice === undefined) {
      totalText = "On request";
      totalNote = "We'll confirm the price for this vehicle type.";
    } else {
      totalText = money(servicePrice + addOnTotal);
      totalNote = "Estimate only. The final total is confirmed when you submit.";
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="grid gap-6">
        <Section id="field-vehicleType" title="Your vehicle" error={errors.vehicleType}>
          <div className="flex flex-wrap gap-3">
            {options.vehicleTypes.map((v) => (
              <label key={v.id} className={`${choiceClass} px-5 py-3 font-semibold`}>
                <input type="radio" name="vehicleType" value={v.id} checked={form.vehicleType === v.id}
                  onChange={() => set("vehicleType", v.id)} className="sr-only" />
                {v.label}
              </label>
            ))}
          </div>
        </Section>

        <Section id="field-serviceType" title="Choose a service" hint="Prices depend on your vehicle type." error={errors.serviceType}>
          <div className="grid gap-3">
            {options.serviceTypes.map((s) => {
              const price = s.priceOnRequest ? undefined : form.vehicleType ? s.prices[form.vehicleType] : undefined;
              const priceText = s.priceOnRequest || (form.vehicleType && price === undefined) ? "Price on request"
                : !form.vehicleType ? "Choose a vehicle for the price" : money(price as number);
              const selected = form.serviceType === s.id;
              return (
                <label key={s.id} className={`${choiceClass} flex gap-3 p-4`}>
                  <input type="radio" name="serviceType" value={s.id} checked={selected}
                    onChange={() => set("serviceType", s.id)} className="mt-1.5 size-4 accent-primary" />
                  <span className="grid flex-1 gap-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-lg font-bold">{s.label}</span>
                      <span className="font-semibold">{priceText}</span>
                    </span>
                    {s.summary && <span className="text-muted-foreground">{s.summary}</span>}
                    {selected && s.inclusions.length > 0 && (
                      <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                        {s.inclusions.map((i) => <li key={i}>{i}</li>)}
                      </ul>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </Section>

        {options.addOns.length > 0 && (
          <Section id="field-addOns" title="Add-ons" hint="Optional extras for your booking." error={errors.addOns}>
            <div className="grid gap-3 sm:grid-cols-2">
              {options.addOns.map((a) => (
                <label key={a.id} className={`${choiceClass} flex items-center gap-3 p-4`}>
                  <input type="checkbox" name="addOns" value={a.id} checked={form.addOns.includes(a.id)}
                    onChange={() => toggleAddOn(a.id)} className="size-4 accent-primary" />
                  <span className="flex-1 font-semibold">{a.label}</span>
                  <span>+{money(a.price)}</span>
                </label>
              ))}
            </div>
          </Section>
        )}

        <Section id="field-date" title="Pick a date" hint="Dates that are already booked can't be selected." error={errors.date}>
          <AvailabilityCalendar availability={availability} selected={form.date} onSelect={(d) => set("date", d)} />
        </Section>

        <Section id="field-details" title="Your details">
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="name" label="Full name" value={form.name} error={errors.name} onChange={(v) => set("name", v)} autoComplete="name" />
              <TextField name="phone" label="Phone" type="tel" inputMode="tel" value={form.phone} error={errors.phone} onChange={(v) => set("phone", v)} autoComplete="tel" />
            </div>
            <TextField name="email" label="Email" type="email" inputMode="email" value={form.email} error={errors.email} onChange={(v) => set("email", v)} autoComplete="email" />
            <TextField name="address" label="Address where we'll meet your vehicle" value={form.address} error={errors.address} onChange={(v) => set("address", v)} autoComplete="street-address" placeholder="Home or work address" />
            <TextField name="notes" label="Notes" optional multiline value={form.notes} error={errors.notes} onChange={(v) => set("notes", v)} placeholder="Pet hair, stains, scratches, anything we should know" />
          </div>
        </Section>
      </div>

      {/* Summary and submit */}
      <aside className="border border-border bg-card p-6 lg:sticky lg:top-24">
        <h2 className="mb-4 text-xl font-bold">Your booking</h2>
        <dl className="grid gap-3">
          <Row label="Vehicle" value={vehicle?.label ?? "Not chosen yet"} />
          <Row label="Service" value={service?.label ?? "Not chosen yet"} />
          {addOnItems.length > 0 && <Row label="Add-ons" value={addOnItems.map((a) => a.label).join(", ")} />}
          <Row label="Date" value={form.date ? longDate(form.date) : "Not chosen yet"} />
        </dl>
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">Estimated total</p>
          <p className="text-3xl font-bold">{totalText}</p>
          <p className="text-sm text-muted-foreground">{totalNote}</p>
        </div>
        {formError && (
          <p id="field-form" role="alert" tabIndex={-1} className="mt-5 border border-destructive p-3 text-destructive outline-none">{formError}</p>
        )}
        <Button type="submit" size="lg" disabled={submitting} className="mt-5 w-full uppercase">
          {submitting ? "Sending..." : "Request booking"}
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">This is a booking request. We'll confirm it by email or phone.</p>
      </aside>
    </form>
  );
}