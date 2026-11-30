
"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { Service } from "@/lib/services";

type Props = {
  services: Service[];
  activeId: string;
  onSelect: (id: string) => void;
};

export default function ServiceTopBar({
  services,
  activeId,
  onSelect,
}: Props) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const el = bar?.querySelector<HTMLElement>(
      `[data-id="${CSS.escape(activeId)}"]`
    );

    if (!bar || !el) return;

    bar.scrollTo({
      left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2,
      behavior: "smooth",
    });
  }, [activeId]);

  return (
    <div className="sticky top-16 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl sm:top-20 lg:hidden">
      <div
        ref={barRef}
        className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {services.map((service) => {
          const active = service.id === activeId;

          return (
            <Button
              key={service.id}
              data-id={service.id}
              size="sm"
              variant="outline"
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(service.id)}
              className={cn(
                "h-9 shrink-0 rounded-full px-4 text-xs font-medium transition-all",
                active
                  ? "border-amber-500 bg-amber-500 text-black shadow-sm hover:border-amber-400 hover:bg-amber-400 hover:text-black"
                  : "border-border/70 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {service.title}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
