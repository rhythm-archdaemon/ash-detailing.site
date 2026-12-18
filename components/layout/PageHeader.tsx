// components/layout/PageHeader.tsx
export default function PageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="border-b-8 border-pollen bg-charcoal text-white">
      <div className="container mx-auto px-4 py-14 sm:py-20">
        <h1 className="text-5xl font-bold sm:text-7xl">{title}</h1>
        <p className="mt-4 max-w-xl text-lg text-white/80">{intro}</p>
      </div>
    </header>
  );
}
