import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({ where: { id }, select: { title: true, isPublic: true } });
  if (!trip || !trip.isPublic) return { title: "Not Found — Traveloop" };
  return { title: `${trip.title} — Shared Itinerary | Traveloop`, description: `View the shared itinerary for ${trip.title}` };
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const CATEGORY_COLORS: Record<string, string> = {
  Sightseeing: "bg-blue-100 text-blue-700", Nature: "bg-emerald-100 text-emerald-700", Heritage: "bg-amber-100 text-amber-700",
  Adventure: "bg-rose-100 text-rose-700", Food: "bg-orange-100 text-orange-700", Shopping: "bg-pink-100 text-pink-700",
  Transport: "bg-slate-100 text-slate-700", Culture: "bg-violet-100 text-violet-700", Spiritual: "bg-purple-100 text-purple-700",
  Relax: "bg-cyan-100 text-cyan-700",
};

export default async function SharedItineraryPage({ params }: PageProps) {
  const { id } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      stops: {
        orderBy: { stopOrder: "asc" },
        include: { activities: { orderBy: { createdAt: "asc" } } },
      },
    },
  });

  if (!trip || !trip.isPublic) notFound();

  const days = Math.max(1, Math.ceil((trip.endDate.getTime() - trip.startDate.getTime()) / 86400000));
  const totalCost = trip.stops.reduce((s, stop) => s + stop.activities.reduce((a, act) => a + (act.estimatedCost ? Number(act.estimatedCost) : 0), 0), 0);

  return (
    <div className="min-h-screen premium-page-bg">
      {/* Simple header */}
      <header className="border-b premium-glass">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 text-sm font-bold text-black shadow-md">T</div>
            <span className="text-lg font-extrabold">Traveloop</span>
          </Link>
          <Badge variant="secondary" className="rounded-full">Shared Itinerary</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        {/* Hero */}
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">{trip.title}</h1>
          {trip.description && <p className="mt-4 max-w-2xl text-yellow-100">{trip.description}</p>}
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            <div className="rounded-3xl bg-white/10 p-4 backdrop-blur"><p className="text-2xl font-extrabold">{days}</p><p className="text-xs text-yellow-100">Days</p></div>
            <div className="rounded-3xl bg-white/10 p-4 backdrop-blur"><p className="text-2xl font-extrabold">{trip.stops.length}</p><p className="text-xs text-yellow-100">Stops</p></div>
            <div className="rounded-3xl bg-white/10 p-4 backdrop-blur"><p className="text-2xl font-extrabold">{trip.budget ? `₹${Number(trip.budget).toLocaleString("en-IN")}` : "—"}</p><p className="text-xs text-yellow-100">Budget</p></div>
            <div className="rounded-3xl bg-white/10 p-4 backdrop-blur"><p className="text-2xl font-extrabold">₹{totalCost.toLocaleString("en-IN")}</p><p className="text-xs text-yellow-100">Est. Cost</p></div>
          </div>
        </section>

        <p className="text-center text-sm text-muted-foreground">{formatDate(trip.startDate)} — {formatDate(trip.endDate)}</p>

        {/* Timeline */}
        {trip.stops.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed premium-glass p-10 text-center"><p className="text-muted-foreground">No stops in this itinerary yet.</p></div>
        ) : (
          <div className="space-y-0">
            {trip.stops.map((stop, idx) => (
              <div key={stop.id} className="relative pl-10">
                {idx < trip.stops.length - 1 && <div className="absolute left-[18px] top-12 bottom-0 w-0.5 bg-gradient-to-b from-yellow-400 to-amber-300" />}
                <div className="absolute left-0 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 text-sm font-bold text-black shadow-md">{idx + 1}</div>
                <Card className="mb-6 rounded-[2rem] shadow-xl">
                  <CardHeader className="pb-3">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <CardTitle className="text-xl">{stop.cityName}, {stop.country}</CardTitle>
                      <Badge variant="secondary" className="rounded-full w-fit">{formatDate(stop.arrivalDate)} → {formatDate(stop.departureDate)}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {stop.activities.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No activities planned.</p>
                    ) : (
                      <div className="space-y-3">
                        {stop.activities.map((act) => (
                          <div key={act.id} className="flex items-center gap-3 rounded-2xl border bg-background p-4">
                            <Badge className={`rounded-full text-xs ${CATEGORY_COLORS[act.category] || "bg-gray-100 text-gray-700"}`}>{act.category}</Badge>
                            <span className="flex-1 font-medium">{act.activityName}</span>
                            {act.estimatedCost && <span className="font-bold text-sm">₹{Number(act.estimatedCost).toLocaleString("en-IN")}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4">Like this itinerary? Create your own!</p>
          <Button asChild className="rounded-2xl premium-button"><Link href="/create-trip">Plan Your Trip</Link></Button>
        </div>
      </main>
    </div>
  );
}
