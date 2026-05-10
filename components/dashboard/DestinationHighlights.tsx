import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { regionalSelections } from "@/data/dashboardData";

// Unsplash images mapped to city names
const CITY_IMAGES: Record<string, string> = {
  Munnar: "https://images.unsplash.com/photo-1625822461338-8a3ced2ef4b0?w=600&q=80",
  Ladakh: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80",
  Manali: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80",
  Goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80",
  Jaipur: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80",
  Darjeeling: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
  Andaman: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
  Srinagar: "https://images.unsplash.com/photo-1597074866923-dc0589150458?w=600&q=80",
  Rishikesh: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
  Varanasi: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80",
};

const FALLBACK = "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=80";

export function DestinationHighlights() {
  const top = [...regionalSelections]
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 6);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Top Destinations</h2>
          <p className="text-sm text-muted-foreground">Highest-rated Indian travel spots.</p>
        </div>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/cities">View all {regionalSelections.length}</Link>
        </Button>
      </div>
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {top.map((p) => (
          <Link
            key={p.id}
            href={`/itinerary-builder?city=${p.id}`}
            className="group relative overflow-hidden rounded-[2rem] shadow-md transition hover:-translate-y-1 hover:shadow-2xl"
          >
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={CITY_IMAGES[p.city] || FALLBACK}
                alt={p.city}
                fill
                sizes="(max-width:640px) 50vw, 16vw"
                className="object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
              <Badge className="mb-2 rounded-full bg-white/20 border-0 text-[10px] text-white backdrop-blur-sm">
                ⭐ {p.rating}
              </Badge>
              <h3 className="text-base font-extrabold leading-tight">{p.city}</h3>
              <p className="text-xs text-white/70">{p.state}</p>
              <p className="mt-1 text-xs font-bold text-amber-300">{p.price}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
