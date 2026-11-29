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

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

type Props = {
  availability: Availability | null; // from getAvailability()
  service?: ServiceOption;           // the chosen service; decides how many free slots a date needs
  selected: string;                  // "YYYY-MM-DD", or "" for nothing chosen
  onSelect: (dateKey: string) => void;
  monthsAhead?: number;              // must match what getAvailability fetched
};

export default function AvailabilityCalendar({
  availability,
  service,
  selected,
  onSelect,
  monthsAhead = AVAILABILITY_MONTHS_AHEAD,
}: Props) {
  const [view, setView] = useState(() => monthStart(new Date()));
  const needed = service?.slotsRequired ?? 1; // 2 = full-day service

  // Earliest date a customer may pick (matches the backend rule)
  const earliest = useMemo(() => {
    const t = new Date();
    return toDateKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() + MIN_ADVANCE_DAYS));
  }, []);

  // Don't let people page past the months we actually loaded.
  const lastMonth = useMemo(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth() + monthsAhead, 1);
  }, [monthsAhead]);

  // If the service or availability changes and the chosen date stops working, clear it.
  useEffect(() => {
    if (!availability || !selected) return;
    if (selected < earliest || freeSlots(selected, availability).length < needed) onSelect("");
  }, [availability, selected, needed, earliest, onSelect]);

  if (!availability) {
    return <div className="h-80 animate-pulse bg-muted" aria-busy="true" aria-label="Loading calendar" />;
  }

  const y = view.getFullYear();
  const m = view.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // weeks start on Monday
  const count = new Date(y, m + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: count }, (_, i) => new Date(y, m, i + 1)),
  ];
  const canPrev = view > monthStart(new Date());
  const canNext = view < lastMonth;

  return (
    <div role="group" aria-label="Choose a date">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={!canPrev} onClick={() => setView(new Date(y, m - 1, 1))}
          className="size-10 border border-border text-xl hover:border-primary disabled:cursor-not-allowed disabled:opacity-30">
          &lsaquo;
        </button>
        <p className="text-lg font-bold" aria-live="polite">{MONTHS[m]} {y}</p>
        <button type="button" aria-label="Next month" disabled={!canNext} onClick={() => setView(new Date(y, m + 1, 1))}
          className="size-10 border border-border text-xl hover:border-primary disabled:cursor-not-allowed disabled:opacity-30">
          &rsaquo;
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-sm text-muted-foreground">
        {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const key = toDateKey(d);
          const free = freeSlots(key, availability).length;
          const tooSoon = key < earliest;
          const booked = !tooSoon && free === 0;
          const partial = !tooSoon && free > 0 && free < needed; // full-day service, only one slot free
          const bookable = !tooSoon && free >= needed;
          const lastSlot = bookable && needed === 1 && free === 1;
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
                "relative aspect-square border text-base transition-colors",
                isSelected ? "border-foreground bg-foreground text-background" : "border-transparent bg-muted hover:border-primary",
                !bookable ? "cursor-not-allowed bg-transparent text-muted-foreground/50 hover:border-transparent" : "",
                booked ? "line-through" : "",
              ].join(" ")}
            >
              {d.getDate()}
              {lastSlot && !isSelected && <span aria-hidden className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span><span aria-hidden className="mr-1.5 inline-block size-3 bg-muted align-middle" />Available</span>
        <span><span aria-hidden className="mr-1.5 inline-block size-3 bg-foreground align-middle" />Selected</span>
        <span><span aria-hidden className="mr-1.5 inline-block size-2 rounded-full bg-primary align-middle" />One slot left</span>
        <span className="line-through">Fully booked</span>
        {needed === 2 && <span>Greyed dates have a slot taken, and this service needs the full day</span>}
      </div>
    </div>
  );
}