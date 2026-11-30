
"use client";

import { useState } from "react";
import type { Availability, BookingOptions, Slot } from "@/lib/booking";

import BookingCalendar from "./BookingCalendar";
import BookingForm from "./BookingForm";

type Props = {
  options: BookingOptions;
  availability: Availability;
};

export default function BookingView({
  options,
  availability,
}: Props) {
  const [date, setDate] = useState<Date | undefined>();

  return (
    <div className="
      mx-auto grid w-full max-w-7xl
      grid-cols-1 items-start gap-6
      lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]
      lg:gap-8
    ">
      {/* Calendar */}
      <div className="
        order-1 min-w-0
        lg:sticky lg:top-28 lg:order-2
      ">
        <div className="
          rounded-2xl border border-border/70
          bg-card p-5 shadow-sm
          sm:p-6
        ">
          <BookingCalendar
            availability={availability}
            selected={date}
            onSelect={setDate} slot={undefined} onSlotChange={function (slot: Slot | undefined): void {
              throw new Error("Function not implemented.");
            } }          />
        </div>
      </div>

      {/* Booking form */}
      <div className="order-2 min-w-0 lg:order-1">
        <BookingForm
          options={options}
          date={date}
          onDateChange={setDate}
        />
      </div>
    </div>
  );
}
