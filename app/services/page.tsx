// app/services/page.tsx
import type { Metadata } from "next";
import ServicesView from "@/components/services/ServiceView";
import { getServices } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services | Ash Mobile Hand Carwash & Detailing",
  description:
    "Interior, exterior and full detailing, plus pet hair removal, brought to your door in Newcastle and the Hunter.",
};

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <main>
      <ServicesView services={services} />
    </main>
  );
}