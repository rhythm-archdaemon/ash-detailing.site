
"use client";

import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { Service } from "@/lib/services";

type Props = {
  services: Service[];
  activeId: string;
  onSelect: (id: string) => void;
};

export default function ServiceSidebar({
  services,
  activeId,
  onSelect,
}: Props) {
  return (
    <aside className="sticky top-28 self-start">
      <Card className="gap-0 overflow-hidden rounded-2xl border-border/70 py-0 shadow-sm">
        <CardHeader className="border-b border-border/70 px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Sparkles className="h-4 w-4" />
            </span>

            <div>
              <p className="text-sm font-semibold">Our services</p>
              <p className="text-xs text-muted-foreground">
                Explore what we offer
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-2">
          <nav aria-label="Services" className="flex flex-col gap-1">
            {services.map((service, index) => {
              const active = service.id === activeId;

              return (
                <Button
                  key={service.id}
                  variant="ghost"
                  aria-current={active ? "true" : undefined}
                  onClick={() => onSelect(service.id)}
                  className={cn(
                    "h-auto min-h-12 w-full justify-between rounded-xl px-3 py-3 text-left",
                    "text-sm font-medium transition-colors",
                    active
                      ? "bg-amber-500/10 text-amber-700 hover:bg-amber-500/15 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs",
                        active
                          ? "bg-amber-500 text-black"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {index + 1}
                    </span>

                    <span className="truncate">{service.title}</span>
                  </span>

                  {active ? (
                    <ArrowRight className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-border" />
                  )}
                </Button>
              );
            })}
          </nav>
        </CardContent>
      </Card>
    </aside>
  );
}
