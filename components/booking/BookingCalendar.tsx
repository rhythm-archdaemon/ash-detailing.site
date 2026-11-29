// components/booking/booking-calendar.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AVAILABILITY_MONTHS_AHEAD,
  MIN_ADVANCE_DAYS,
  SLOT_LABELS,
  freeSlots,
  toDateKey,
  type Availability,
  type ServiceOption,
  type Slot,
} from "@/lib/booking";

type Props = {
  availability: Availability;
  service?: ServiceOption; // the chosen service: decides how many free slots a date needs
  selected: Date | undefined;
  onSelect: (date: Date | undefined) => void;
  slot: Slot | undefined;
  onSlotChange: (slot: Slot | undefined) => void;
  monthsAhead?: number; // must match what getAvailability() loaded
};

const legend = [
  { label: "Available", dot: "bg-emerald-500" },
  { label: "One slot left", dot: "bg-amber-500" },
  { label: "Fully booked", dot: "bg-red-500" },
];

export default function BookingCalendar({
  availability,
  service,
  selected,
  onSelect,
  slot,
  onSlotChange,
  monthsAhead = AVAILABILITY_MONTHS_AHEAD,
}: Props) {
  const needed = service?.slotsRequired ?? 1; // 2 = full-day service

  // Read the clock after mount so the server-rendered HTML and the browser agree.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const first = useMemo(
    () => (today ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + MIN_ADVANCE_DAYS) : null),
    [today],
  );
  const earliestKey = first ? toDateKey(first) : "";

  const isTooSoon = (d: Date) => toDateKey(d) < earliestKey;
  const freeCount = (d: Date) => freeSlots(toDateKey(d), availability).length;

  const selectedKey = selected ? toDateKey(selected) : "";
  const selectedFree = selectedKey ? freeSlots(selectedKey, availability) : [];
  const freeKey = selectedFree.join(",");

  // Keep the selection valid when the service or the availability changes.
  useEffect(() => {
    if (!first || !selected) return;
    if (isTooSoon(selected) || selectedFree.length < needed) {
      onSelect(undefined);
      onSlotChange(undefined);
    } else if (needed === 2) {
      if (slot) onSlotChange(undefined); // full-day services take no slot
    } else if (slot && !selectedFree.includes(slot)) {
      onSlotChange(undefined);
    } else if (!slot && selectedFree.length === 1) {
      onSlotChange(selectedFree[0]); // only one choice left: pick it
    }
    // The callbacks and helpers are recreated every render, so they're left out on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, selectedKey, freeKey, needed, slot]);

  if (!first || !today) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="h-80 animate-pulse rounded-md bg-muted" aria-busy="true" aria-label="Loading calendar" />
        </CardContent>
      </Card>
    );
  }

  const handleSelect = (date: Date | undefined) => {
    onSelect(date);
    onSlotChange(undefined); // the effect re-picks the slot if only one is left
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Choose a date</CardTitle>
        {!service && (
          <p className="text-sm text-muted-foreground">Choose a service first so we can show the right dates.</p>
        )}
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="flex justify-center">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            defaultMonth={first}
            startMonth={new Date(today.getFullYear(), today.getMonth(), 1)}
            endMonth={new Date(today.getFullYear(), today.getMonth() + monthsAhead, 1)}
            // Selectable: far enough ahead, with enough free slots for this service
            disabled={(date) => isTooSoon(date) || freeCount(date) < needed}
            modifiers={{
              available: (d: Date) => !isTooSoon(d) && freeCount(d) === 2,
              limited: (d: Date) => !isTooSoon(d) && freeCount(d) === 1,
              booked: (d: Date) => !isTooSoon(d) && freeCount(d) === 0,
            }}
            modifiersClassNames={{
              available:
                "rounded-md bg-emerald-500/10 [&>button]:font-semibold [&>button]:text-emerald-700 dark:[&>button]:text-emerald-400",
              limited:
                "rounded-md bg-amber-500/15 [&>button]:!opacity-100 [&>button]:text-amber-700 dark:[&>button]:text-amber-400",
              booked:
                "rounded-md bg-red-500/10 [&>button]:!opacity-100 [&>button]:text-red-700 [&>button]:line-through dark:[&>button]:text-red-400",
            }}
            className="[--cell-size:--spacing(10)] sm:[--cell-size:--spacing(12)]"
          />
        </div>

        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 border-t pt-4 text-sm">
          {legend.map(({ label, dot }) => (
            <li key={label} className="flex items-center gap-2 text-muted-foreground">
              <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
              {label}
            </li>
          ))}
        </ul>
        {needed === 2 && (
          <p className="text-center text-sm text-muted-foreground">
            This service needs the full day, so dates with a slot already taken can&apos;t be chosen.
          </p>
        )}

        {selected && (
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm font-medium">Time</p>
            {needed === 2 ? (
              <p className="text-sm text-muted-foreground">
                This service takes the full day, so there&apos;s no time to pick.
              </p>
            ) : (
              <div role="group" aria-label="Choose a time" className="grid grid-cols-2 gap-2">
                {(Object.keys(SLOT_LABELS) as Slot[]).map((s) => {
                  const open = selectedFree.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!open}
                      aria-pressed={slot === s}
                      onClick={() => onSlotChange(s)}
                      className={[
                        "rounded-md border px-3 py-2 text-sm transition-colors",
                        slot === s ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary",
                        !open ? "cursor-not-allowed opacity-40 line-through hover:border-border" : "",
                      ].join(" ")}
                    >
                      {SLOT_LABELS[s]}
                      {!open && " (taken)"}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}