"use client";

import Link from "next/link";
import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { listTrips, deleteTrip } from "@/actions/trips";

interface Trip {
  id: string;
  title: string;
  description: string | null;
  budget: string | null;
  startDate: string;
  endDate: string;
  createdAt: string;
}

function getBudgetNumber(b: string | null) {
  if (!b) return 0;
  return Number(b.replace(/[^0-9.]/g, ""));
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function durationDays(s: string, e: string) {
  return Math.max(1, Math.ceil((new Date(e).getTime() - new Date(s).getTime()) / 86400000));
}

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    listTrips().then((t) => { setTrips(t); setLoading(false); });
  }, []);

  const filtered = trips.filter((t) => {
    const q = search.toLowerCase();
    return t.title.toLowerCase().includes(q) || (t.description ?? "").toLowerCase().includes(q);
  }).sort((a, b) => {
    if (sort === "budget-low") return getBudgetNumber(a.budget) - getBudgetNumber(b.budget);
    if (sort === "budget-high") return getBudgetNumber(b.budget) - getBudgetNumber(a.budget);
    if (sort === "date-newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return 0;
  });

  function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"?`)) return;
    startTransition(async () => {
      const res = await deleteTrip(id);
      if (res.success) {
        setTrips((p) => p.filter((t) => t.id !== id));
        setMessage(`${title} deleted.`);
        setTimeout(() => setMessage(""), 3000);
      }
    });
  }

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        {/* Hero */}
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Trip Management</Badge>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">My Trips</h1>
              <p className="mt-4 max-w-2xl text-yellow-100">View, edit, delete and manage your saved travel plans.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px]">
              <div className="rounded-3xl bg-white/10 p-5 backdrop-blur"><p className="text-3xl font-extrabold">{trips.length}</p><p className="text-sm text-yellow-100">Total Trips</p></div>
              <div className="rounded-3xl bg-white/10 p-5 backdrop-blur"><p className="text-3xl font-extrabold">₹{trips.reduce((s, t) => s + getBudgetNumber(t.budget), 0).toLocaleString("en-IN")}</p><p className="text-sm text-yellow-100">Total Budget</p></div>
            </div>
          </div>
        </section>

        {message && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">{message}</div>}

        {/* Filter bar */}
        <section className="sticky top-20 z-30 rounded-[2rem] border premium-glass p-4 shadow-xl backdrop-blur">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search trips..." className="h-12 rounded-2xl bg-background" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-12 rounded-2xl border bg-background px-4 text-sm">
              <option value="default">Sort by default</option>
              <option value="budget-low">Budget: Low → High</option>
              <option value="budget-high">Budget: High → Low</option>
              <option value="date-newest">Newest first</option>
            </select>
            <Button asChild className="h-12 rounded-2xl premium-button"><Link href="/create-trip">New Trip</Link></Button>
          </div>
        </section>

        {/* Trip grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1,2,3].map(i => <div key={i} className="h-64 rounded-[2rem] bg-muted animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <section className="rounded-[2rem] border border-dashed premium-glass p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold">No trips found</h2>
            <p className="mt-2 text-muted-foreground">{trips.length === 0 ? "Create your first trip to get started!" : "Try changing your search."}</p>
            <Button asChild className="mt-6 rounded-xl"><Link href="/create-trip">Create New Trip</Link></Button>
          </section>
        ) : (
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((trip) => {
              const days = durationDays(trip.startDate, trip.endDate);
              return (
                <Card key={trip.id} className="group overflow-hidden rounded-[2rem] border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl dark:bg-background">
                  <CardContent className="p-0">
                    {/* Gradient header instead of image */}
                    <div className="relative h-36 overflow-hidden bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-400">
                      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
                      <div className="absolute bottom-4 left-5 right-5 text-white">
                        <h2 className="text-2xl font-extrabold">{trip.title}</h2>
                        {trip.description && <p className="mt-1 text-sm text-white/90 line-clamp-1">{trip.description}</p>}
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Days</p><p className="text-lg font-bold">{days}</p></div>
                        <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Budget</p><p className="text-lg font-bold">{trip.budget ? `₹${getBudgetNumber(trip.budget).toLocaleString("en-IN")}` : "—"}</p></div>
                        <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Start</p><p className="text-sm font-bold">{formatDate(trip.startDate)}</p></div>
                      </div>
                      <div className="mt-5 grid grid-cols-3 gap-3">
                        <Button asChild className="rounded-xl"><Link href={`/trips/${trip.id}`}>View</Link></Button>
                        <Button asChild variant="outline" className="rounded-xl"><Link href={`/trips/${trip.id}`}>Edit</Link></Button>
                        <Button type="button" variant="outline" onClick={() => handleDelete(trip.id, trip.title)} disabled={pending} className="rounded-xl text-red-600 hover:text-red-700">Delete</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
