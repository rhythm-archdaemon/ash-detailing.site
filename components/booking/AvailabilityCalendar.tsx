
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AVAILABILITY_MONTHS_AHEAD,
  MIN_ADVANCE_DAYS,
  freeSlots,
  toDateKey,
  type Availability,
  type ServiceOption,
} from "@/lib/booking";

import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const monthStart = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), 1);

type Props = {
  availability: Availability | null;
  service?: ServiceOption;
  selected: string;
  onSelect: (dateKey: string) => void;
  monthsAhead?: number;
};

export default function AvailabilityCalendar({
  availability,
  service,
  selected,
  onSelect,
  monthsAhead = AVAILABILITY_MONTHS_AHEAD,
}: Props) {
  const [view, setView] = useState(() => monthStart(new Date()));

  const needed = service?.slotsRequired ?? 1;

  const earliest = useMemo(() => {
    const t = new Date();

    return toDateKey(
      new Date(
        t.getFullYear(),
        t.getMonth(),
        t.getDate() + MIN_ADVANCE_DAYS
      )
    );
  }, []);

  const lastMonth = useMemo(() => {
    const t = new Date();

    return new Date(
      t.getFullYear(),
      t.getMonth() + monthsAhead,
      1
    );
  }, [monthsAhead]);

  useEffect(() => {
    if (!availability || !selected) return;

    if (
      selected < earliest ||
      freeSlots(selected, availability).length < needed
    ) {
      onSelect("");
    }
  }, [availability, selected, needed, earliest, onSelect]);

  if (!availability) {
    return (
      <div
        className="h-80 animate-pulse rounded-xl bg-muted"
        aria-busy="true"
        aria-label="Loading calendar"
      />
    );
  }

  const y = view.getFullYear();
  const m = view.getMonth();

  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();

  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from(
      { length: count },
      (_, i) => new Date(y, m, i + 1)
    ),
  ];

  const canPrev = view > monthStart(new Date());
  const canNext = view < lastMonth;

  return (
    <div
      role="group"
      aria-label="Choose a date"
      className="w-full space-y-5"
    >
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-semibold tracking-tight">
            {MONTHS[m]} {y}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Select an available date
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            disabled={!canPrev}
            onClick={() => setView(new Date(y, m - 1, 1))}
            className="
              flex size-9 items-center justify-center
              rounded-full text-muted-foreground
              transition-colors hover:bg-muted hover:text-foreground
              disabled:cursor-not-allowed disabled:opacity-30
            "
          >
            <ChevronLeft className="size-4" />
          </button>

          <button
            type="button"
            aria-label="Next month"
            disabled={!canNext}
            onClick={() => setView(new Date(y, m + 1, 1))}
            className="
              flex size-9 items-center justify-center
              rounded-full text-muted-foreground
              transition-colors hover:bg-muted hover:text-foreground
              disabled:cursor-not-allowed disabled:opacity-30
            "
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="
              flex h-9 items-center justify-center
              text-xs font-medium text-muted-foreground
            "
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar dates */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (!d) {
            return <div key={`empty-${i}`} />;
          }

          const key = toDateKey(d);
          const free = freeSlots(key, availability).length;

          const tooSoon = key < earliest;
          const booked = !tooSoon && free === 0;

          const partial =
            !tooSoon && free > 0 && free < needed;

          const bookable = !tooSoon && free >= needed;

          const lastSlot =
            bookable && needed === 1 && free === 1;

          const isSelected = key === selected;

          const status = tooSoon
            ? "unavailable"
            : booked
              ? "fully booked"
              : partial
                ? "only one slot free, this service needs a full day"
                : lastSlot
                  ? "available, one slot left"
                  : "available";

          return (
            <button
              key={key}
              type="button"
              disabled={!bookable}
              aria-pressed={isSelected}
              aria-label={`${d.toDateString()}, ${status}`}
              onClick={() => onSelect(key)}
              className={[
                "group relative flex aspect-square w-full",
                "items-center justify-center rounded-lg",
                "text-sm font-medium transition-all duration-150",

                isSelected
                  ? "bg-foreground text-background shadow-sm"
                  : "",

                bookable && !isSelected
                  ? "bg-muted/50 text-foreground hover:bg-muted hover:ring-1 hover:ring-primary/40"
                  : "",

                !bookable
                  ? "cursor-not-allowed bg-transparent text-muted-foreground/35"
                  : "",
              ].join(" ")}
            >
              <span className={booked ? "line-through" : ""}>
                {d.getDate()}
              </span>

              {/* Last available slot indicator */}
              {lastSlot && !isSelected && (
                <span
                  aria-hidden="true"
                  className="
                    absolute bottom-1.5 size-1
                    rounded-full bg-amber-500
                  "
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Availability legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-muted-foreground/50" />
          <span className="text-xs text-muted-foreground">
            Available
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-foreground" />
          <span className="text-xs text-muted-foreground">
            Selected
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-amber-500" />
          <span className="text-xs text-muted-foreground">
            Last slot
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground/40 line-through">
            15
          </span>
          <span className="text-xs text-muted-foreground">
            Booked
          </span>
        </div>
      </div>

      {needed === 2 && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Dates with only one available slot cannot be selected
          because this service requires a full day.
        </p>
      )}
    </div>
  );
}
