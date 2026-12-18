// app/gallery/page.tsx
import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Gallery | Ash Detailing Services" };

// [Unsplash photo id, description]
const groups: Record<string, [string, string][]> = {
  "Wash and foam": [
    ["1761312834150-4beefff097a7", "Black car covered in suds"],
    ["1633014041037-f5446fb4ce99", "Grey car in white foam"],
    ["1608506375591-b90e1f955e4b", "Foam sprayed onto a black sports car"],
    ["1607860108855-64acf2078ed9", "Rinsing a black coupe"],
    ["1761312834165-c27d037b3a6b", "Two cars under foam"],
    ["1762933855598-273a51b47649", "Dark car being washed"],
    ["1762933868999-a7adb3f60287", "Car in an automatic wash"],
  ],
  "Hands-on detail": [
    ["1780558852670-3f49298ecc1f", "Machine polishing a blue bonnet"],
    ["1708805282683-50a060eba80f", "Brushing a tyre"],
    ["1771491237218-cbd4a707497e", "Cleaning a classic dashboard"],
    ["1771491237209-b89bc7290588", "Brushing dashboard trim"],
    ["1732357624591-f2137085659b", "Wiping paint with a yellow cloth"],
    ["1771340742493-52fbd5476ccb", "Topping up engine oil"],
  ],
  "Finished looks": [
    ["1567808291548-fc3ee04dbcf0", "Parked black car"],
    ["1508974239320-0a029497e820", "Red sports car"],
    ["1485291571150-772bcfc10da5", "Black sedan"],
    ["1605437241278-c1806d14a4d9", "Black and grey interior"],
    ["1520340356584-f9917d1eea6f", "Black car in monochrome"],
    ["1554294314-80a5fb7e6bd5", "Black Mercedes-Benz"],
    ["1530675706010-bc677ce30ab6", "Red sports car on concrete"],
  ],
};

export default function GalleryPage() {
  return (
    <main>
      <PageHeader title="Gallery" intro="Foam, brushes, polish and the finish they leave behind." />
      {Object.entries(groups).map(([name, photos]) => (
        <section key={name} className="container mx-auto px-4 pt-14 last:pb-20">
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl">{name}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map(([id, alt], i) => (
              <Card key={id} className={`py-0 ${i === 0 ? "sm:col-span-2" : ""}`}>
                <img src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=1200`} alt={alt} loading="lazy" className="h-72 w-full object-cover" />
              </Card>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
