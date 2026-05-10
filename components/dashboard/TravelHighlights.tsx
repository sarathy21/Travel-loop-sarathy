import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const highlights = [
  {
    title: "Hill Station Escape",
    desc: "Ooty, Munnar, Kodaikanal — misty mountains and tea gardens.",
    href: "/cities",
    tag: "Nature",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
  },
  {
    title: "Beach Holiday",
    desc: "Goa, Varkala, Gokarna — sun, sand and coastal bliss.",
    href: "/cities",
    tag: "Beach",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
  },
  {
    title: "Heritage Tour",
    desc: "Jaipur, Hampi, Mysore — forts, palaces and living history.",
    href: "/cities",
    tag: "Heritage",
    image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80",
  },
  {
    title: "Adventure Trip",
    desc: "Rishikesh, Ladakh, Spiti — rafting, trekking and more.",
    href: "/cities",
    tag: "Adventure",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
  },
];

export function TravelHighlights() {
  return (
    <section>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Travel Inspiration</h2>
          <p className="text-sm text-muted-foreground">Pick a travel style and start planning.</p>
        </div>
        <Button asChild variant="outline" className="rounded-xl"><Link href="/cities">Explore all destinations</Link></Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {highlights.map((item) => (
          <Link key={item.title} href={item.href} className="group relative overflow-hidden rounded-[2rem] shadow-md transition hover:-translate-y-1 hover:shadow-2xl">
            <div className="relative aspect-[4/5] w-full">
              <Image src={item.image} alt={item.title} fill sizes="(max-width:640px) 100vw, 25vw" className="object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <Badge className="mb-3 rounded-full bg-white/20 border-0 text-white backdrop-blur-sm">{item.tag}</Badge>
              <h3 className="text-xl font-extrabold leading-tight">{item.title}</h3>
              <p className="mt-1 text-sm text-white/80 line-clamp-2">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
