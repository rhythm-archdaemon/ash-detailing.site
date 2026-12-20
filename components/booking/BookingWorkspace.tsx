
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  CheckCircle2,
  CarFront,
  Sparkles,
  CalendarDays,
  UserRound,
  MapPin,
  Mail,
  Phone,
  Clock,
  ArrowRight,
  ShieldCheck,
  Check,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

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

const money = (n: number) =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits:
      Math.round(n * 100) % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);

const longDate = (key: string) =>
  fromDateKey(key).toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const EMPTY_FORM: BookingRequest = {
  name: "",
  email: "",
  phone: "",
  address: "",
  serviceType: "",
  addOns: [],
  vehicleType: "",
  date: "",
  notes: "",
};

const FIELD_ORDER: (keyof BookingRequest | "form")[] = [
  "vehicleType",
  "serviceType",
  "addOns",
  "date",
  "slot",
  "name",
  "email",
  "phone",
  "address",
  "notes",
  "form",
];

/* ───────── Validation ───────── */

function validate(f: BookingRequest): FieldErrors {
  const e: FieldErrors = {};

  if (!f.vehicleType) e.vehicleType = "Choose your vehicle type.";
  if (!f.serviceType) e.serviceType = "Choose a service.";
  if (!f.date) e.date = "Pick a date on the calendar.";

  if (f.name.trim().length < 2) {
    e.name = "Enter your full name.";
  }

  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) {
    e.email = "Enter a valid email address.";
  }

  if (f.phone.replace(/\D/g, "").length < 8) {
    e.phone = "Enter a valid phone number.";
  }

  if (f.address.trim().length < 5) {
    e.address = "Enter the address where we should meet your vehicle.";
  }

  return e;
}

function focusFirst(errs: FieldErrors) {
  const key = FIELD_ORDER.find((k) => errs[k]);

  if (!key) return;

  requestAnimationFrame(() => {
    const el = document.getElementById(`field-${key}`);

    if (!el) return;

    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    const target = el.matches("input,select,textarea")
      ? el
      : el.querySelector<HTMLElement>(
          "input,button,textarea,select"
        );

    (target ?? el).focus({ preventScroll: true });
  });
}

/* ───────── Shared styles ───────── */

const inputClass =
  "h-11 w-full rounded-lg border-border bg-background shadow-none transition-colors placeholder:text-muted-foreground/70 focus-visible:ring-1";

const sectionClass =
  "rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6";

const labelClass = "text-sm font-medium";

/* ───────── Section component ───────── */

function Section({
  id,
  title,
  hint,
  error,
  icon: Icon,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  error?: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section className={sectionClass}>
      <fieldset
        id={id}
        className="min-w-0"
        aria-describedby={error ? `${id}-error` : undefined}
      >
        <div className="mb-5 flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted">
            <Icon className="size-4 text-muted-foreground" />
          </div>

          <div className="min-w-0 pt-0.5">
            <legend className="text-base font-semibold tracking-tight">
              {title}
            </legend>

            {hint && (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {hint}
              </p>
            )}
          </div>
        </div>

        {children}

        {error && (
          <p
            id={`${id}-error`}
            className="mt-3 flex items-center gap-2 text-sm text-destructive"
          >
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </p>
        )}
      </fieldset>
    </section>
  );
}

/* ───────── Text field component ───────── */

type TextFieldProps = {
  name: keyof BookingRequest;
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  optional?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  inputMode?: "text" | "tel" | "email";
};

function TextField({
  name,
  label,
  value,
  error,
  onChange,
  optional,
  multiline,
  type = "text",
  autoComplete,
  placeholder,
  inputMode,
}: TextFieldProps) {
  const id = `field-${name}`;

  const shared = {
    id,
    name,
    value,
    placeholder,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : undefined,
  };

  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className={labelClass}>
        {label}

        {optional && (
          <span className="ml-1 font-normal text-muted-foreground">
            (optional)
          </span>
        )}
      </Label>

      {multiline ? (
        <Textarea
          {...shared}
          rows={4}
          onChange={(e) => onChange(e.target.value)}
          className="
            min-h-24 resize-y rounded-lg border-border
            bg-background shadow-none
            placeholder:text-muted-foreground/70
            focus-visible:ring-1
          "
        />
      ) : (
        <Input
          {...shared}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}

      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/* ───────── Summary row ───────── */

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium leading-relaxed">
        {value}
      </dd>
    </div>
  );
}

/* ───────── Confirmation ───────── */

type Confirmation = {
  reference: string;
  totalPrice: number | null;
  date: string;
  service: string;
  email: string;
  slot?: string;
};

/* ───────── Main booking workspace ───────── */

export default function BookingWorkspace() {
    const [options, setOptions] =
    useState<BookingOptions | null>(null);

  const [availability, setAvailability] =
    useState<Availability | null>(null);

  const [loadError, setLoadError] = useState("");

  const [form, setForm] =
    useState<BookingRequest>(EMPTY_FORM);

  const [errors, setErrors] =
    useState<FieldErrors>({});

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [done, setDone] =
    useState<Confirmation | null>(null);

  const doneHeading = useRef<HTMLHeadingElement>(null);

  /* ───────── Load booking data ───────── */

  const load = useCallback(async () => {
    try {
      const [opts, avail] = await Promise.all([
        getBookingOptions(),
        getAvailability(),
      ]);
      

      setOptions(opts);
      setAvailability(avail);

      const preset =
        new URLSearchParams(window.location.search).get("service") ?? "";

      const match = opts.serviceTypes.find(
        (s) => s.id === preset || slugify(s.label) === preset
      );

      if (match) {
        setForm((f) =>
          f.serviceType
            ? f
            : { ...f, serviceType: match.id }
        );
      }
    } catch {
      setLoadError(
        "We couldn't load the booking options. Please check your connection and try again."
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (done) doneHeading.current?.focus();
  }, [done]);

  const refreshAvailability = useCallback(async () => {
    try {
      setAvailability(await getAvailability());
    } catch {
      // Keep showing the old calendar.
    }
  }, []);

  /* ───────── Form state ───────── */

  const set = <K extends keyof BookingRequest>(
    key: K,
    value: BookingRequest[K]
  ) => {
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
    set(
      "addOns",
      form.addOns.includes(id)
        ? form.addOns.filter((x) => x !== id)
        : [...form.addOns, id]
    );

  /* ───────── Submit booking ───────── */

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (submitting) return;

    const problems = validate(form);
    const selectedService = options?.serviceTypes.find((item) => item.id === form.serviceType);
    if (selectedService?.slotsRequired === 1 && !form.slot) problems.slot = "Choose a morning or afternoon slot.";

    if (Object.keys(problems).length) {
      setErrors(problems);
      setFormError("Please check the highlighted fields.");
      focusFirst(problems);
      return;
    }

    setSubmitting(true);
    setErrors({});
    setFormError("");

    let result: Awaited<ReturnType<typeof submitBooking>>;

    try {
      result = await submitBooking({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
      });
    } catch {
      setSubmitting(false);
      setFormError(
        "Something went wrong while submitting your booking. Please try again."
      );
      return;
    }

    setSubmitting(false);

    if (result.ok) {
      setDone({
        reference: result.reference,
        totalPrice: result.totalPrice,
        date: form.date,
        service:
          options?.serviceTypes.find(
            (s) => s.id === form.serviceType
          )?.label ?? "",
        email: form.email.trim(),
        slot: form.slot,
      });

      setForm(EMPTY_FORM);

      void refreshAvailability();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setErrors(result.fieldErrors);

    setFormError(
      result.fieldErrors.form ?? result.message
    );

    if (result.fieldErrors.date) {
      setForm((f) => ({ ...f, date: "" }));
      void refreshAvailability();
    }

    focusFirst({
      ...result.fieldErrors,
      form: result.fieldErrors.form ?? result.message,
    });
  }

  /* ───────── Loading / error states ───────── */

  if (loadError && !options) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-2xl rounded-2xl border border-destructive/30 bg-card p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-3">
          <AlertCircle className="size-5 text-destructive" />

          <p className="font-medium">{loadError}</p>
        </div>

        <Button
          onClick={() => {
            setLoadError("");
            void load();
          }}
          variant="outline"
          className="rounded-lg"
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!options || !availability) {
    return (
      <div
        className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_24rem]"
        aria-busy="true"
        aria-label="Loading booking options"
      >
        <div className="grid gap-6">
          <div className="h-40 animate-pulse rounded-2xl bg-muted" />
          <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          <div className="h-52 animate-pulse rounded-2xl bg-muted" />
        </div>

        <div className="h-80 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  /* ───────── Confirmation state ───────── */

  if (done) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="
          overflow-hidden rounded-2xl border
          border-border/70 bg-card shadow-sm
        ">
          <div className="flex flex-col items-center px-6 py-12 text-center sm:px-12">
            <div className="
              mb-6 flex size-20 items-center justify-center
              rounded-full bg-emerald-500/10
            ">
              <CheckCircle2 className="size-10 text-emerald-600" />
            </div>

            <p className="
              mb-2 text-xs font-semibold uppercase
              tracking-[0.18em] text-emerald-600
            ">
              Successfully submitted
            </p>

            <h2
              ref={doneHeading}
              tabIndex={-1}
              className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl"
            >
              Booking request received
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Thank you for choosing us. Your booking request
              has been received and we'll get in touch shortly
              to confirm everything.
            </p>

            {/* Reference */}
            <div className="
              mt-8 w-full rounded-xl border
              border-dashed border-border bg-muted/30 p-5
            ">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Your booking reference
              </p>

              <p className="
                mt-2 font-mono text-3xl font-bold
                tracking-widest
              ">
                {done.reference}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Keep this reference for future communication.
              </p>
            </div>

            {/* Booking details */}
            <div className="mt-6 w-full rounded-xl border border-[#dce8c9] bg-[#f5f9ed] p-5 text-left"><p className="text-xs font-black uppercase tracking-[.18em] text-[#6d883f]">Keep the good feeling going</p><h3 className="mt-2 text-xl font-bold text-[#17231f]">Get more from every detail.</h3><p className="mt-2 text-sm leading-6 text-[#68736b]">Ash members enjoy up to 20% off detailing, priority booking and member-only offers. Explore a plan after your booking.</p><Link href="/membership" className="mt-4 inline-flex rounded-full bg-[#17231f] px-5 py-3 text-sm font-bold text-white">Explore membership plans →</Link></div>
            <div className="mt-6 w-full rounded-xl border border-border/70 p-5 text-left">
              <h3 className="mb-4 text-sm font-semibold">
                Booking summary
              </h3>

              <dl className="grid gap-3">
                <Row label="Service" value={done.service} />

                <Row label="Date" value={longDate(done.date)} />
                {done.slot && <Row label="Time slot" value={done.slot === "MORNING" ? "Morning" : "Afternoon"} />}

                <Row
                  label="Estimated total"
                  value={
                    done.totalPrice !== null
                      ? money(done.totalPrice)
                      : "Price to be confirmed"
                  }
                />

                <Row label="Email" value={done.email} />
              </dl>
            </div>

            <div className="
              mt-6 flex w-full items-start gap-3
              rounded-xl bg-muted/40 p-4 text-left
            ">
              <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                We'll confirm your booking by email or phone.
                Please keep your booking reference handy.
              </p>
            </div>

            <Button
              className="mt-8 h-11 w-full rounded-lg sm:w-auto"
              onClick={() => {
                setDone(null);
                void refreshAvailability();
              }}
            >
              <RotateCcw className="mr-2 size-4" />
              Make another booking
            </Button>
          </div>
        </div>
      </div>
    );
  }

  /* ───────── Derived summary values ───────── */

  const service = options.serviceTypes.find(
    (s) => s.id === form.serviceType
  );

  const vehicle = options.vehicleTypes.find(
    (v) => v.id === form.vehicleType
  );

  const addOnItems = options.addOns.filter(
    (a) => form.addOns.includes(a.id)
  );

  const addOnTotal = addOnItems.reduce(
    (sum, a) => sum + a.price,
    0
  );

  const servicePrice =
    service &&
    !service.priceOnRequest &&
    form.vehicleType
      ? service.prices[form.vehicleType]
      : undefined;

  let totalText = "-";
  let totalNote = "Choose a service to see pricing.";

  if (service) {
    if (service.priceOnRequest) {
      totalText = "On request";

      totalNote =
        addOnTotal > 0
          ? `Plus ${money(addOnTotal)} for add-ons. We'll confirm the full price.`
          : "We'll confirm the price after reviewing your request.";
    } else if (!form.vehicleType) {
      totalNote = "Choose a vehicle type to see the price.";
    } else if (servicePrice === undefined) {
      totalText = "On request";
      totalNote = "We'll confirm the price for this vehicle type.";
    } else {
      totalText = money(servicePrice + addOnTotal);

      totalNote =
        "Estimate only. The final total is confirmed when you submit.";
    }
  }

  const completedSteps = [
    !!form.vehicleType,
    !!form.serviceType,
    !!form.date,
    !!form.name && !!form.email && !!form.phone && !!form.address,
  ].filter(Boolean).length;

  /* ───────── Main booking form ───────── */

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="
        mx-auto grid w-full max-w-7xl
        items-start gap-6
        lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]
        lg:gap-8
      "
    >
      {/* Main form sections */}
      <div className="grid min-w-0 gap-5">

        {/* Vehicle selection */}
        <Section
          id="field-vehicleType"
          title="Your vehicle"
          hint="First, tell us what type of vehicle you have."
          error={errors.vehicleType}
          icon={CarFront}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {options.vehicleTypes.map((v) => {
              const selected = form.vehicleType === v.id;

              return (
                <label
                  key={v.id}
                  className={`
                    relative flex min-h-14 cursor-pointer
                    items-center justify-center rounded-xl
                    border px-3 py-3 text-center
                    text-sm font-medium transition-all
                    ${
                      selected
                        ? "border-foreground bg-foreground text-background shadow-sm"
                        : "border-border/70 bg-background hover:border-foreground/30 hover:bg-muted/40"
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="vehicleType"
                    value={v.id}
                    checked={selected}
                    onChange={() => set("vehicleType", v.id)}
                    className="sr-only"
                  />

                  {v.label}

                  {selected && (
                    <Check className="absolute right-2 top-2 size-3.5" />
                  )}
                </label>
              );
            })}
          </div>
        </Section>

        {/* Service selection */}
        <Section
          id="field-serviceType"
          title="Choose a service"
          hint="Select the service that best suits your needs."
          error={errors.serviceType}
          icon={Sparkles}
        >
          <div className="grid gap-3">
            {options.serviceTypes.map((s) => {
              const price =
                s.priceOnRequest
                  ? undefined
                  : form.vehicleType
                    ? s.prices[form.vehicleType]
                    : undefined;

              const priceText =
                s.priceOnRequest ||
                (form.vehicleType && price === undefined)
                  ? "Price on request"
                  : !form.vehicleType
                    ? "Select vehicle first"
                    : money(price as number);

              const selected = form.serviceType === s.id;

              return (
                <label
                  key={s.id}
                  className={`
                    relative flex cursor-pointer gap-3
                    rounded-xl border p-4 transition-all
                    ${
                      selected
                        ? "border-foreground/60 bg-muted/50 ring-1 ring-foreground/10"
                        : "border-border/70 bg-background hover:border-foreground/30 hover:bg-muted/20"
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value={s.id}
                    checked={selected}
                    onChange={() => { set("serviceType", s.id); set("slot", undefined); }}
                    className="mt-1 size-4 shrink-0 accent-primary"
                  />

                  <span className="grid min-w-0 flex-1 gap-2">
                    <span className="flex flex-wrap items-start justify-between gap-2">
                      <span className="font-semibold leading-relaxed">
                        {s.label}
                      </span>

                      <span className={`
                        text-sm font-semibold
                        ${selected ? "text-foreground" : "text-muted-foreground"}
                      `}>
                        {priceText}
                      </span>
                    </span>

                    {s.summary && (
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {s.summary}
                      </span>
                    )}

                    {selected && s.inclusions.length > 0 && (
                      <span className="
                        mt-2 grid gap-2 border-t
                        border-border/70 pt-3
                      ">
                        {s.inclusions.map((item) => (
                          <span
                            key={item}
                            className="flex items-start gap-2 text-xs text-muted-foreground"
                          >
                            <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                            {item}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </Section>

        {/* Add-ons */}
        {options.addOns.length > 0 && (
          <Section
            id="field-addOns"
            title="Additional add-ons"
            hint="Give your booking a little extra with these optional services."
            error={errors.addOns}
            icon={Sparkles}
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {options.addOns.map((a) => {
                const selected = form.addOns.includes(a.id);

                return (
                  <label
                    key={a.id}
                    className={`
                      flex cursor-pointer items-center gap-3
                      rounded-xl border p-3.5 transition-all
                      ${
                        selected
                          ? "border-foreground/50 bg-muted/50"
                          : "border-border/70 bg-background hover:border-foreground/30 hover:bg-muted/20"
                      }
                    `}
                  >
                    <input
                      type="checkbox"
                      name="addOns"
                      value={a.id}
                      checked={selected}
                      onChange={() => toggleAddOn(a.id)}
                      className="size-4 shrink-0 accent-primary"
                    />

                    <span className="min-w-0 flex-1 text-sm font-medium">
                      {a.label}
                    </span>

                    <span className="shrink-0 text-sm font-semibold">
                      +{money(a.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </Section>
        )}

        {/* Calendar */}
        <Section
          id="field-date"
          title="Pick a date"
          hint="Choose a date that works best for you. Unavailable dates cannot be selected."
          error={errors.date}
          icon={CalendarDays}
        >
          <AvailabilityCalendar
            availability={availability}
            selected={form.date}
            onSelect={(d) => { set("date", d); if (form.slot && (availability.taken[d] ?? []).includes(form.slot)) set("slot", undefined); }}
          />
        </Section>

        {/* Morning / afternoon slot */}
        {service?.slotsRequired === 1 && (
          <Section id="field-slot" title="Choose a time slot" hint="Select the half-day that works best for you." error={errors.slot} icon={Clock}>
            <div className="grid grid-cols-2 gap-3">
              {([{value:"MORNING",label:"Morning",time:"8:00 am – 12:00 pm"},{value:"AFTERNOON",label:"Afternoon",time:"12:00 pm – 4:00 pm"}] as const).map((slot) => {
                const unavailable = !!form.date && (availability.taken[form.date] ?? []).includes(slot.value);
                return (
                  <label key={slot.value} className={"rounded-xl border p-4 transition " + (unavailable ? "cursor-not-allowed opacity-40" : "cursor-pointer") + (form.slot===slot.value ? " border-[#17231f] bg-[#f2f7e9]" : " border-border/70 hover:bg-muted/30")}>
                    <input type="radio" name="slot" value={slot.value} checked={form.slot===slot.value} disabled={unavailable} onChange={()=>set("slot",slot.value)} className="sr-only"/>
                    <span className="block font-semibold">{slot.label}</span><span className="mt-1 block text-xs text-muted-foreground">{unavailable ? "Already booked" : slot.time}</span>
                  </label>
                );
              })}
            </div>
          </Section>
        )}
        {service?.slotsRequired === 2 && <div className="rounded-xl border border-[#dce8c9] bg-[#f5f9ed] p-4 text-sm text-[#526057]">This is a full-day service. Both morning and afternoon slots will be reserved.</div>}

        {/* Customer details */}
        <Section
          id="field-details"
          title="Your details"
          hint="Where can we reach you and where should we meet your vehicle?"
          error={undefined}
          icon={UserRound}
        >
          <div className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                name="name"
                label="Full name"
                value={form.name}
                error={errors.name}
                onChange={(v) => set("name", v)}
                autoComplete="name"
                placeholder="Your full name"
              />

              <TextField
                name="phone"
                label="Phone number"
                type="tel"
                inputMode="tel"
                value={form.phone}
                error={errors.phone}
                onChange={(v) => set("phone", v)}
                autoComplete="tel"
                placeholder="Your phone number"
              />
            </div>

            <TextField
              name="email"
              label="Email address"
              type="email"
              inputMode="email"
              value={form.email}
              error={errors.email}
              onChange={(v) => set("email", v)}
              autoComplete="email"
              placeholder="you@example.com"
            />

            <TextField
              name="address"
              label="Meeting address"
              value={form.address}
              error={errors.address}
              onChange={(v) => set("address", v)}
              autoComplete="street-address"
              placeholder="Home or work address"
            />

            <TextField
              name="notes"
              label="Additional notes"
              optional
              multiline
              value={form.notes}
              error={errors.notes}
              onChange={(v) => set("notes", v)}
              placeholder="Pet hair, stains, scratches, parking instructions, or anything else we should know..."
            />
          </div>
        </Section>
      </div>

      {/* Booking summary */}
      <aside className="min-w-0 lg:sticky lg:top-24">
        <div className="
          overflow-hidden rounded-2xl
          border border-border/70 bg-card shadow-sm
        ">
          {/* Summary heading */}
          <div className="border-b border-border/70 bg-muted/20 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Your booking
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Review your selections
                </p>
              </div>

              <div className="
                flex size-10 items-center justify-center
                rounded-xl bg-background
              ">
                <CalendarDays className="size-5 text-muted-foreground" />
              </div>
            </div>

            {/* Progress */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Booking progress
                </span>

                <span className="font-semibold">
                  {completedSteps}/4
                </span>
              </div>

              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`
                      h-1.5 flex-1 rounded-full transition-colors
                      ${
                        step < completedSteps
                          ? "bg-foreground"
                          : "bg-muted"
                      }
                    `}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Summary details */}
          <div className="p-5">
            <dl className="grid gap-4">
              <Row
                label="Vehicle"
                value={vehicle?.label ?? "Not selected"}
              />

              <Row
                label="Service"
                value={service?.label ?? "Not selected"}
              />

              {addOnItems.length > 0 && (
                <Row
                  label="Add-ons"
                  value={addOnItems.map((a) => a.label).join(", ")}
                />
              )}

              {form.slot && <Row label="Time slot" value={form.slot === "MORNING" ? "Morning" : "Afternoon"} />}
              <Row
                label="Date"
                value={
                  form.date
                    ? longDate(form.date)
                    : "Not selected"
                }
              />
            </dl>

            {/* Selected date indicator */}
            {form.date && (
              <div className="
                mt-5 flex items-center gap-3
                rounded-xl bg-muted/40 p-3
              ">
                <div className="
                  flex size-10 shrink-0 flex-col
                  items-center justify-center rounded-lg
                  bg-background
                ">
                  <span className="text-[9px] font-semibold uppercase text-muted-foreground">
                    {fromDateKey(form.date).toLocaleDateString("en-AU", {
                      month: "short",
                    })}
                  </span>

                  <span className="text-base font-bold leading-none">
                    {fromDateKey(form.date).getDate()}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium">
                    Selected date
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    {longDate(form.date)}
                  </p>
                </div>
              </div>
            )}

            {/* Price */}
            <div className="mt-6 border-t border-border/70 pt-5">
              <p className="text-sm font-medium text-muted-foreground">
                Estimated total
              </p>

              <p className="mt-1 text-3xl font-bold tracking-tight">
                {totalText}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {totalNote}
              </p>
            </div>

            {/* Form errors */}
            {formError && (
              <div
                id="field-form"
                role="alert"
                tabIndex={-1}
                className="
                  mt-5 flex items-start gap-2
                  rounded-xl border border-destructive/30
                  bg-destructive/5 p-3 text-sm
                  text-destructive outline-none
                "
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {formError}
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="
                mt-6 h-12 w-full rounded-lg
                bg-amber-500 font-semibold text-black
                shadow-sm transition-colors
                hover:bg-amber-400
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

            {/* Trust message */}
            <div className="mt-4 flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                This is a booking request, not an instant
                confirmation. We'll contact you by email or
                phone to confirm your appointment.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
