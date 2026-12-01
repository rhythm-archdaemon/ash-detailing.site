// app/services/page.tsx
import type { Metadata } from "next";
import ServicesView from "@/components/services/ServiceView";

export const metadata: Metadata = {
  title: "Services | Ash Mobile Hand Carwash & Detailing",
  description:
    "Interior, exterior and full detailing, plus pet hair removal, brought to your door in Newcastle and the Hunter.",
};

export default async function ServicesPage() {
  return (
    <main>
      <ServicesView />
    </main>
  );
}