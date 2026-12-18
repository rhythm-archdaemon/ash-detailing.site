// app/tools/page.tsx
import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Tools | Ash Detailing Services" };

// [name, what it does, Amazon search words]. Swap the href for a product link when you have one.
const tools = [
  ["Pressure washer", "Rinses off grit before you touch the paint.", "electric pressure washer car"],
  ["Snow foam cannon", "Coats the car in foam to loosen dirt.", "snow foam cannon"],
  ["pH-neutral car shampoo", "Cleans without stripping wax.", "ph neutral car shampoo"],
  ["Wash mitt", "Holds grit away from the surface.", "microfibre wash mitt"],
  ["Two buckets with grit guards", "Keeps rinse water apart from soapy water.", "car wash bucket grit guard"],
  ["Drying towel", "Dries a whole panel without swirls.", "microfibre car drying towel"],
  ["Wheel brush set", "Reaches between spokes and barrels.", "wheel cleaning brush set"],
  ["Clay bar kit", "Lifts bonded contamination from paint.", "clay bar kit car"],
  ["Dual-action polisher", "Reduces light swirl marks.", "dual action car polisher"],
  ["Wet and dry vacuum", "Cleans carpets, seats and spills.", "wet dry vacuum car"],
  ["Pet hair remover", "Pulls fur out of carpet and fabric.", "car pet hair remover"],
  ["Detailing brushes", "Gets into vents, seams and badges.", "car detailing brush set"],
];

export default function ToolsPage() {
  return (
    <main>
      <PageHeader title="Tools" intro="Gear for keeping your car clean between details. Links open a search on Amazon Australia." />
      <ul className="container mx-auto grid gap-5 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map(([name, use, query]) => (
          <li key={name}>
            <Card className="h-full">
              <CardHeader><CardTitle className="text-2xl font-bold">{name}</CardTitle></CardHeader>
              <CardContent className="flex-1 text-base text-muted-foreground">{use}</CardContent>
              <CardFooter>
                <Button variant="outline" nativeButton={false} render={<a href={`https://www.amazon.com.au/s?k=${encodeURIComponent(query)}`} target="_blank" rel="noopener noreferrer" />}>
                  Shop on Amazon <ExternalLink />
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
