// app/about/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "About | Ash Detailing Services" };

const values = [
  ["Clear pricing", "Prices are listed by vehicle type. Custom jobs are quoted first."],
  ["Hand finished", "Gentle hand washing that looks after your paintwork."],
  ["Mobile", "We come to your home or workplace, so there is no drop-off."],
];

const steps = [
  ["Send a request", "Choose your vehicle, service and preferred date."],
  ["We confirm", "We contact you to lock in the appointment and price."],
  ["We come to you", "Your car is washed and detailed where it is parked."],
];

const faqs = [
  ["Which areas do you cover?", "Newcastle, Lake Macquarie, Maitland and the Hunter Valley."],
  ["Is my booking confirmed straight away?", "No. It is a request until we contact you to confirm it."],
  ["Can you handle pet hair?", "Yes. Mention it in your booking notes so we can allow for it."],
  ["Can I ask for something custom?", "Yes. Tell us what you need and we can tailor a package."],
];

export default function AboutPage() {
  return (
    <main>
      <PageHeader title="About us" intro="Affordable, reliable car care at your doorstep in Newcastle and the Hunter." />

      <section className="container mx-auto grid items-center gap-10 px-4 py-16 lg:grid-cols-2">
        <div className="max-w-prose space-y-4 text-lg">
          <h2 className="text-4xl font-bold">A car wash that fits around your day</h2>
          <p>Ash Mobile Hand Carwash &amp; Detailing is a mobile service based in Newcastle, NSW. We bring the equipment and products straight to your home or workplace.</p>
          <p>Every vehicle is washed and detailed by hand, with the same care we would give our own.</p>
        </div>
        <img src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&q=70&w=1200" alt="Rinsing a black coupe by hand" className="aspect-[4/3] w-full rounded-xl object-cover" />
      </section>

      <section className="container mx-auto grid gap-5 px-4 md:grid-cols-3">
        {values.map(([title, text]) => (
          <Card key={title}>
            <CardHeader><CardTitle className="text-2xl font-bold">{title}</CardTitle></CardHeader>
            <CardContent className="text-base text-muted-foreground">{text}</CardContent>
          </Card>
        ))}
      </section>

      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-8 text-4xl font-bold">How a visit works</h2>
        <ol className="grid gap-8 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="border-t-4 border-pollen pt-4">
              <h3 className="text-2xl font-bold">{i + 1}. {title}</h3>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container mx-auto max-w-3xl px-4 pb-20">
        <h2 className="mb-4 text-4xl font-bold">Common questions</h2>
        <Accordion>
          {faqs.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-lg">{q}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <Button size="lg" className="mt-10" nativeButton={false} render={<Link href="/booking" />}>Book a service</Button>
      </section>
    </main>
  );
}
