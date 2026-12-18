// components/home/Hero.tsx
import Image from "next/image";
import Link from "next/link";
import HeroImage from "@/public/images/heroImage.jpg";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative isolate -mt-16 flex min-h-svh items-end overflow-hidden pb-36 pt-24 sm:-mt-20 lg:pb-32">
      <Image src={HeroImage} alt="A freshly detailed car with a glossy finish" fill priority sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal via-charcoal/60 to-transparent" />
      <div className="container mx-auto px-4 text-white">
        <h1 className="max-w-3xl text-6xl font-bold leading-[0.95] sm:text-7xl lg:text-8xl">A showroom finish, at your front door.</h1>
        <p className="mt-5 max-w-xl text-lg text-white/85">Hand washing and detailing at homes and workplaces across Newcastle and the Hunter. We bring the equipment, you keep your day.</p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Button size="lg" nativeButton={false} render={<Link href="/booking" />}>Book a detail</Button>
          <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/services" />}>See services and prices</Button>
        </div>
      </div>
    </section>
  );
}
