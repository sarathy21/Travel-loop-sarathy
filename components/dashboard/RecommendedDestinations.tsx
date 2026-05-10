import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Place {
  id: number;
  city: string;
  state: string;
  tag: string;
  price: string;
  days: string;
  rating: string;
  bestTime: string;
  image: string;
  imagePosition: string;
}

interface RecommendedDestinationsProps {
  places: Place[];
}

/** Tag → gradient mapping for visual variety */
const TAG_GRADIENTS: Record<string, string> = {
  "Nature Escape": "from-emerald-500 to-teal-600",
  "Beach Trip": "from-cyan-500 to-blue-600",
  Heritage: "from-amber-500 to-orange-600",
  "Hill Station": "from-green-500 to-emerald-600",
  Adventure: "from-rose-500 to-red-600",
  "Snow Trip": "from-slate-400 to-slate-600",
  Spiritual: "from-purple-500 to-violet-600",
  "Tea Hills": "from-lime-500 to-green-600",
  "Lake City": "from-sky-500 to-blue-600",
  "City Break": "from-zinc-500 to-gray-600",
  "Capital City": "from-indigo-500 to-blue-600",
  "Island Trip": "from-teal-500 to-cyan-600",
};

export function RecommendedDestinations({ places }: RecommendedDestinationsProps) {
  if (places.length === 0) {
    return (
      <section className="rounded-[2rem] border border-dashed premium-glass p-12 text-center shadow-sm">
        <h2 className="text-2xl font-bold">No destinations found</h2>
        <p className="mt-2 text-muted-foreground">
          Try adjusting your search or filters.
        </p>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Recommended Destinations
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore {places.length} handpicked Indian travel spots.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {places.map((place) => {
          const gradient =
            TAG_GRADIENTS[place.tag] ?? "from-yellow-500 to-amber-600";

          return (
            <div
              key={place.id}
              className="group relative overflow-hidden rounded-[2rem] border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl dark:bg-background"
            >
              {/* Decorative blob */}
              <div
                className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${gradient} opacity-20 transition group-hover:scale-150`}
              />

              <div className="relative p-5">
                {/* Badge */}
                <Badge
                  className={`rounded-full bg-gradient-to-r ${gradient} border-0 px-3 py-1 text-xs text-white`}
                >
                  {place.tag}
                </Badge>

                {/* City & State */}
                <h3 className="mt-4 text-xl font-extrabold">{place.city}</h3>
                <p className="text-sm text-muted-foreground">{place.state}</p>

                {/* Stats */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-muted/50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Budget
                    </p>
                    <p className="text-sm font-bold">{place.price}</p>
                  </div>
                  <div className="rounded-2xl bg-muted/50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Duration
                    </p>
                    <p className="text-sm font-bold">{place.days}</p>
                  </div>
                  <div className="rounded-2xl bg-muted/50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Rating
                    </p>
                    <p className="text-sm font-bold">⭐ {place.rating}</p>
                  </div>
                  <div className="rounded-2xl bg-muted/50 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Best Time
                    </p>
                    <p className="text-sm font-bold">{place.bestTime}</p>
                  </div>
                </div>

                {/* Action */}
                <Button
                  asChild
                  className="mt-5 w-full rounded-xl premium-button"
                >
                  <Link href={`/itinerary-builder?city=${place.id}`}>
                    Plan Trip
                  </Link>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
