import Link from "next/link";
import Image from "next/image";

const actions = [
  { title: "Create Trip", desc: "Plan a new journey", href: "/create-trip", image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&q=80" },
  { title: "Explore Cities", desc: "30+ destinations", href: "/cities", image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=80" },
  { title: "Build Itinerary", desc: "Day-wise stops", href: "/itinerary-builder", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&q=80" },
  { title: "Track Budget", desc: "Manage expenses", href: "/budget", image: "https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?w=400&q=80" },
  { title: "View Timeline", desc: "Itinerary overview", href: "/itinerary-view", image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&q=80" },
  { title: "Packing List", desc: "Track checklist", href: "/checklist", image: "https://images.unsplash.com/photo-1553531384-cc64ac80f931?w=400&q=80" },
];

export function QuickActions() {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-2xl font-bold tracking-tight">Quick Actions</h2>
        <p className="text-sm text-muted-foreground">Jump to any feature in one click.</p>
      </div>
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {actions.map((action) => (
          <Link key={action.title} href={action.href} className="group relative overflow-hidden rounded-[2rem] shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="relative aspect-[4/3] w-full">
              <Image src={action.image} alt={action.title} fill sizes="(max-width:640px) 50vw, 16vw" className="object-cover transition duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
              <h3 className="text-sm font-extrabold leading-tight">{action.title}</h3>
              <p className="text-[11px] text-white/70">{action.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
