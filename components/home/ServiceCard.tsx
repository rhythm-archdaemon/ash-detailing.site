import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Service } from "@/lib/services";

const formatPrice = (n: number) => `$${n.toLocaleString("en-AU")}`;

export default function ServiceCard({ service }: { service: Service }) {
  const { title, image, imageAlt, description, priceOnRequest, prices, discountPercent } = service;
  return (
    <Card className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-[#e5e9e4] bg-white pt-0 shadow-[0_12px_45px_rgba(20,35,28,.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(20,35,28,.12)]">
      {discountPercent > 0 && <div className="absolute left-4 top-4 z-10 -rotate-3 rounded-full bg-[#d4f17a] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#17231f] shadow-lg">Save {discountPercent}%</div>}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#edf0eb]">
        <Image src={image} alt={imageAlt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105"/>
      </div>
      <CardHeader className="pb-2"><CardTitle className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight text-[#17231f]">{title}</CardTitle></CardHeader>
      <CardContent className="flex-1"><ul className="space-y-2">{description.map((item)=><li key={item} className="flex items-start gap-2 text-sm text-[#68736b]"><Check className="mt-0.5 size-4 shrink-0 text-[#779b39]"/><span>{item}</span></li>)}</ul></CardContent>
      <CardFooter className="flex flex-col items-stretch gap-4 border-t border-[#edf0eb] pt-4">
        <div className="space-y-1 text-sm text-[#68736b]">{priceOnRequest?<p className="font-semibold text-[#17231f]">Price on request</p>:prices.slice(0,2).map(({vehicleType,amount,originalAmount})=><p key={vehicleType}>{vehicleType} from <span className="font-bold text-[#17231f]">{formatPrice(amount)}</span>{originalAmount>amount&&<span className="ml-2 text-xs text-[#929b93] line-through">{formatPrice(originalAmount)}</span>}</p>)}</div>
        <Button nativeButton={false} render={<Link href={`/booking?service=${service.id}`}/>} className="h-11 rounded-full bg-[#17231f] font-semibold text-white hover:bg-[#2b4036]">Book this service <ArrowUpRight className="ml-2 size-4"/></Button>
      </CardFooter>
    </Card>
  );
}
