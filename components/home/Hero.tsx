"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const slides = [
  { src: "/images/heroImage.jpg", alt: "A freshly detailed car with a glossy finish", eyebrow: "MOBILE DETAILING · NEWCASTLE & THE HUNTER", title: "A showroom finish. Wherever you are.", copy: "Thoughtful, hands-on car care at your home or workplace. We bring the products, tools and attention to detail." },
  { src: "/images/interior-detail.jpg", alt: "Carefully cleaned vehicle interior", eyebrow: "INTERIOR RESTORATION", title: "Love the inside as much as the drive.", copy: "From everyday dust to the details you stopped noticing, bring your cabin back to its best." },
  { src: "/images/engine-detail.jpg", alt: "A clean, detailed vehicle engine bay", eyebrow: "THE DETAILS MATTER", title: "Every surface deserves a little care.", copy: "A considered clean, quality products and a finish that feels as good as it looks." },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((n) => (n + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);
  const slide = slides[active];
  return (
    <section className="relative isolate flex min-h-[680px] items-end overflow-hidden bg-[#101a1d] pb-20 pt-36 text-white sm:min-h-[760px] sm:pb-24">
      {slides.map((item, index) => (
        <Image key={item.src} src={item.src} alt={item.alt} fill priority={index === 0} sizes="100vw" className={`absolute inset-0 -z-20 object-cover transition-opacity duration-1000 ${index === active ? "opacity-100" : "opacity-0"}`} />
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101a1d]/95 via-[#101a1d]/65 to-[#101a1d]/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101a1d]/70 via-transparent to-[#101a1d]/20" />
      <div className="container mx-auto grid w-full items-end gap-12 px-5 lg:grid-cols-[1fr_auto]">
        <div className="max-w-3xl">
          <p className="mb-6 flex items-center gap-2 text-xs font-semibold tracking-[.24em] text-[#d4f17a]"><Sparkles size={15}/>{slide.eyebrow}</p>
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-6xl font-bold uppercase leading-[.92] tracking-tight sm:text-7xl lg:text-8xl">{slide.title}</h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/75 sm:text-lg">{slide.copy}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/booking"/>} className="h-12 rounded-full bg-[#d4f17a] px-7 font-bold text-[#17231f] hover:bg-[#e2f8a0]">Book your detail <ArrowRight className="ml-2 size-4"/></Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/services"/>} className="h-12 rounded-full border-white/40 bg-white/5 px-7 text-white hover:bg-white/15">Explore services</Button>
          </div>
        </div>
        <div className="flex items-center gap-3 lg:pb-2">
          <span className="mr-2 text-xs tracking-[.18em] text-white/60">0{active + 1} <span className="text-white/30">/ 0{slides.length}</span></span>
          <button aria-label="Previous slide" onClick={() => setActive((n) => (n + slides.length - 1) % slides.length)} className="grid size-11 place-items-center rounded-full border border-white/30 transition hover:bg-white/15"><ChevronLeft/></button>
          <button aria-label="Next slide" onClick={() => setActive((n) => (n + 1) % slides.length)} className="grid size-11 place-items-center rounded-full border border-white/30 transition hover:bg-white/15"><ChevronRight/></button>
          <div className="ml-2 flex gap-1.5">{slides.map((s,i)=><button key={s.src} aria-label={`Show slide ${i+1}`} onClick={()=>setActive(i)} className={`h-1.5 rounded-full transition-all ${i===active?"w-8 bg-[#d4f17a]":"w-3 bg-white/40"}`}/>)}</div>
        </div>
      </div>
    </section>
  );
}
