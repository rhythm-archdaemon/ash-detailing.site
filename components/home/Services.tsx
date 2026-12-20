"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import ServiceCard from "./ServiceCard";
import { getCatalogue, type Catalogue } from "@/lib/catalogue";

const money=(n:number)=>new Intl.NumberFormat("en-AU",{style:"currency",currency:"AUD",maximumFractionDigits:0}).format(n);

export default function Services() {
  const [catalogue,setCatalogue]=useState<Catalogue|null>(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{let live=true;getCatalogue().then(v=>{if(live)setCatalogue(v)}).catch(()=>{if(live)setFailed(true)});return()=>{live=false}},[]);
  return (
    <section className="bg-[#f5f7f2] py-20 sm:py-28">
      <div className="container mx-auto px-5">
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl"><p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[.22em] text-[#718d43]"><Sparkles size={15}/> CARE, YOUR WAY</p><h2 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-none text-[#17231f] sm:text-5xl">A better kind of clean.</h2><p className="mt-4 max-w-xl text-[#68736b]">Choose a little refresh or a complete reset. Every service comes to you, with the right care for your vehicle.</p></div>
          <Link href="/services" className="inline-flex items-center gap-2 text-sm font-bold text-[#17231f] hover:text-[#718d43]">View all services <ArrowRight size={16}/></Link>
        </div>
        {!catalogue&&!failed&&<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(n=><div key={n} className="h-96 animate-pulse rounded-2xl bg-white"/>)}</div>}
        {failed&&<p className="rounded-xl border border-dashed border-[#cbd3c8] p-8 text-center text-sm text-[#68736b]">Our service list is temporarily unavailable. Please visit the booking page or contact us.</p>}
        {catalogue&&<>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{catalogue.services.slice(0,3).map((s)=> <ServiceCard key={s.id} service={{id:s.id,title:s.name,tagline:s.summary,overview:s.summary,image:s.image??"/images/heroImage.jpg",imageAlt:s.imageAlt,description:s.inclusions.slice(0,3),included:s.inclusions,duration:s.slotsRequired===2?"Full day":"Half day",slotsRequired:s.slotsRequired,priceOnRequest:s.priceOnRequest,discountPercent:s.discountPercent,prices:s.prices.map(p=>({vehicleTypeId:p.vehicleTypeId,vehicleType:p.vehicleType,amount:p.amount,originalAmount:p.originalAmount}))}}/>)}</div>
          {catalogue.addOns.length>0&&<div className="mt-16"><div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.2em] text-[#718d43]">THE FINISHING TOUCHES</p><h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#17231f]">Add a little extra</h3></div><Link href="/services" className="text-sm font-semibold text-[#17231f]">All add-ons →</Link></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{catalogue.addOns.slice(0,6).map(a=><div key={a.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#e2e8df] bg-white p-5"><div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-[#17231f]">{a.name}</p>{a.discountPercent>0&&<span className="rounded-full bg-[#e8f4d4] px-2 py-1 text-[10px] font-black uppercase text-[#58752c]">-{a.discountPercent}%</span>}</div><p className="mt-1 text-xs text-[#68736b]">Optional service add-on</p></div><div className="text-right"><p className="font-bold text-[#17231f]">{money(a.price)}</p>{a.originalPrice>a.price&&<p className="text-xs text-[#929b93] line-through">{money(a.originalPrice)}</p>}</div></div>)}</div></div>}
        </>}
      </div>
    </section>
  );
}
