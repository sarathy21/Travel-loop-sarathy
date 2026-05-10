import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardTrip } from "@/actions/dashboard";

interface Props { trips: DashboardTrip[]; }

// Map trip titles to Unsplash images by keyword
function getTripImage(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("goa") || t.includes("beach")) return "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80";
  if (t.includes("kerala") || t.includes("munnar")) return "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80";
  if (t.includes("manali") || t.includes("snow") || t.includes("shimla")) return "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80";
  if (t.includes("jaipur") || t.includes("rajasthan")) return "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80";
  if (t.includes("ooty") || t.includes("hill")) return "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80";
  if (t.includes("ladakh") || t.includes("leh")) return "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80";
  if (t.includes("varanasi")) return "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80";
  return "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80";
}

export function RecentTrips({ trips }: Props) {
  if (trips.length === 0) return null;

  return (
    <section>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Your Trips</h2>
          <p className="text-sm text-muted-foreground">Your most recent travel plans.</p>
        </div>
        <Button asChild variant="outline" className="rounded-xl"><Link href="/trips">View all</Link></Button>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {trips.map((trip) => {
          const start = new Date(trip.startDate);
          const end = new Date(trip.endDate);
          const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
          const daysUntil = Math.ceil((start.getTime() - Date.now()) / 86400000);
          const status = daysUntil > 7 ? "Planning" : daysUntil > 0 ? "Upcoming" : daysUntil >= -days ? "On Trip" : "Completed";
          const sc: Record<string, string> = { Planning: "bg-blue-500/80 text-white", Upcoming: "bg-amber-500/80 text-white", "On Trip": "bg-emerald-500/80 text-white", Completed: "bg-gray-500/80 text-white" };

          return (
            <Card key={trip.id} className="group overflow-hidden rounded-3xl border-0 bg-background shadow-lg transition hover:-translate-y-1 hover:shadow-2xl">
              <CardContent className="p-0">
                {/* Image header */}
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image src={getTripImage(trip.title)} alt={trip.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute right-4 top-4">
                    <Badge className={`rounded-full border-0 backdrop-blur-sm ${sc[status]}`}>{status}</Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-2xl font-extrabold truncate drop-shadow-lg">{trip.title}</h3>
                    {trip.description && <p className="text-sm text-white/80 truncate">{trip.description}</p>}
                  </div>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-lg font-extrabold">{trip.stopCount}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Stops</p></div>
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-lg font-extrabold">{trip.activityCount}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Activities</p></div>
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-lg font-extrabold">{days}d</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Duration</p></div>
                  </div>

                  <div className="mt-4 space-y-2 rounded-2xl bg-muted/30 p-4 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Dates</span><span className="font-medium">{start.toLocaleDateString("en-IN",{day:"numeric",month:"short"})} – {end.toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Budget</span><span className="font-medium">{trip.budget ? `₹${Number(trip.budget).toLocaleString("en-IN")}` : "—"}</span></div>
                  </div>

                  {daysUntil > 0 && (
                    <div className="mt-3 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 px-4 py-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 text-sm font-extrabold text-black shadow">{daysUntil}</div>
                      <div><p className="text-sm font-bold text-amber-800">{daysUntil === 1 ? "Day" : "Days"} to go</p><p className="text-xs text-amber-600">Until departure</p></div>
                    </div>
                  )}

                  <div className="mt-5 flex gap-3">
                    <Button asChild className="flex-1 rounded-xl premium-button"><Link href={`/trips/${trip.id}`}>Open Trip</Link></Button>
                    <Button asChild variant="outline" className="flex-1 rounded-xl"><Link href="/itinerary-view">Timeline</Link></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
