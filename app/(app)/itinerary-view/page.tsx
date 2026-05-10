"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listTrips } from "@/actions/trips";
import { listStops } from "@/actions/stops";

interface Trip { id: string; title: string; startDate: string; endDate: string; budget: string | null; }
interface Stop { id: string; cityName: string; country: string; arrivalDate: string; departureDate: string; stopOrder: number; activities: Activity[]; }
interface Activity { id: string; activityName: string; category: string; estimatedCost: string | null; }

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function ItineraryViewPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [stops, setStops] = useState<Stop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { listTrips().then((t) => { setTrips(t); setLoading(false); }); }, []);
  useEffect(() => { if (!selectedTrip) { setStops([]); return; } listStops(selectedTrip).then(setStops); }, [selectedTrip]);

  const trip = trips.find((t) => t.id === selectedTrip);
  const totalCost = stops.reduce((s, stop) => s + stop.activities.reduce((a, act) => a + (act.estimatedCost ? parseFloat(act.estimatedCost) : 0), 0), 0);

  const CATEGORY_COLORS: Record<string, string> = {
    Sightseeing: "bg-blue-100 text-blue-700", Nature: "bg-emerald-100 text-emerald-700", Heritage: "bg-amber-100 text-amber-700",
    Adventure: "bg-rose-100 text-rose-700", Food: "bg-orange-100 text-orange-700", Shopping: "bg-pink-100 text-pink-700",
    Transport: "bg-slate-100 text-slate-700", Culture: "bg-violet-100 text-violet-700", Spiritual: "bg-purple-100 text-purple-700",
    Relax: "bg-cyan-100 text-cyan-700",
  };

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Timeline</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Itinerary View</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Review your complete travel schedule in a clean timeline format.</p>
        </section>

        <Card className="rounded-[2rem] shadow-xl">
          <CardHeader><CardTitle>Select Trip</CardTitle></CardHeader>
          <CardContent>
            {loading ? <div className="h-12 rounded-2xl bg-muted animate-pulse" /> : trips.length === 0 ? (
              <div className="text-center py-8"><p className="text-muted-foreground">No trips yet.</p><Button asChild className="mt-4 rounded-xl"><Link href="/create-trip">Create Trip</Link></Button></div>
            ) : (
              <select value={selectedTrip} onChange={(e) => setSelectedTrip(e.target.value)} className="h-12 w-full rounded-2xl border bg-background px-4 text-sm">
                <option value="">Choose a trip...</option>
                {trips.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            )}
          </CardContent>
        </Card>

        {selectedTrip && trip && (
          <>
            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-gradient-to-br from-yellow-400 to-amber-500 p-5 text-black shadow-lg"><p className="text-sm opacity-80">Stops</p><p className="text-3xl font-extrabold">{stops.length}</p></div>
              <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-lg"><p className="text-sm opacity-80">Activities</p><p className="text-3xl font-extrabold">{stops.reduce((s, st) => s + st.activities.length, 0)}</p></div>
              <div className="rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 p-5 text-white shadow-lg"><p className="text-sm opacity-80">Est. Cost</p><p className="text-3xl font-extrabold">₹{totalCost.toLocaleString("en-IN")}</p></div>
            </div>

            {/* Timeline */}
            {stops.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed premium-glass p-10 text-center">
                <h3 className="text-xl font-bold">No stops added</h3>
                <p className="mt-2 text-sm text-muted-foreground">Add stops to your trip to see the itinerary.</p>
                <Button asChild className="mt-4 rounded-xl"><Link href={`/trips/${selectedTrip}`}>Edit Trip</Link></Button>
              </div>
            ) : (
              <div className="space-y-0">
                {stops.map((stop, idx) => (
                  <div key={stop.id} className="relative pl-10">
                    {/* Timeline line */}
                    {idx < stops.length - 1 && <div className="absolute left-[18px] top-12 bottom-0 w-0.5 bg-gradient-to-b from-yellow-400 to-amber-300" />}
                    {/* Dot */}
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
                          <p className="text-sm text-muted-foreground">No activities planned for this stop.</p>
                        ) : (
                          <div className="space-y-3">
                            {stop.activities.map((act) => (
                              <div key={act.id} className="flex items-center gap-3 rounded-2xl border bg-background p-4">
                                <Badge className={`rounded-full text-xs ${CATEGORY_COLORS[act.category] || "bg-gray-100 text-gray-700"}`}>{act.category}</Badge>
                                <span className="flex-1 font-medium">{act.activityName}</span>
                                {act.estimatedCost && <span className="font-bold text-sm">₹{parseFloat(act.estimatedCost).toLocaleString("en-IN")}</span>}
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
          </>
        )}
      </div>
    </main>
  );
}
