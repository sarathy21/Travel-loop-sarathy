"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { regionalSelections } from "@/data/dashboardData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, MapPin, IndianRupee, CalendarDays } from "lucide-react";

export default function CitiesPage() {
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("All");
  const [maxBudget, setMaxBudget] = useState("");
  const tags = ["All", ...Array.from(new Set(regionalSelections.map((p) => p.tag)))];

  // AI Suggestion State
  const [totalBudget, setTotalBudget] = useState("");
  const [totalDays, setTotalDays] = useState("");
  const [suggestedPlace, setSuggestedPlace] = useState<(typeof regionalSelections)[0] | null>(null);

  const filtered = useMemo(() => {
    return regionalSelections.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = p.city.toLowerCase().includes(q) || p.state.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q);
      const matchTag = tag === "All" || p.tag === tag;
      
      let matchBudget = true;
      if (maxBudget) {
        const placePrice = Number(p.price.replace(/[^0-9]/g, ""));
        matchBudget = placePrice <= Number(maxBudget);
      }

      return matchSearch && matchTag && matchBudget;
    });
  }, [search, tag, maxBudget]);

  const handleSuggest = () => {
    if (!totalBudget || !totalDays) return;
    const budgetPerDay = Number(totalBudget) / Number(totalDays);
    
    // Find places within budget, sorted by rating
    const validPlaces = regionalSelections
      .filter((p) => Number(p.price.replace(/[^0-9]/g, "")) <= budgetPerDay)
      .sort((a, b) => Number(b.rating) - Number(a.rating));

    if (validPlaces.length > 0) {
      // Pick a top rated place randomly among the top 3
      const topPick = validPlaces[Math.floor(Math.random() * Math.min(3, validPlaces.length))];
      setSuggestedPlace(topPick);
    } else {
      // If no place fits, suggest the cheapest one
      const cheapest = [...regionalSelections].sort((a, b) => 
        Number(a.price.replace(/[^0-9]/g, "")) - Number(b.price.replace(/[^0-9]/g, ""))
      )[0];
      setSuggestedPlace(cheapest);
    }
  };

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Discover India</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">City Search</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Explore Indian destinations and filter by your travel budget.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white/10 p-5 backdrop-blur"><p className="text-3xl font-extrabold">{regionalSelections.length}</p><p className="text-sm text-yellow-100">Destinations</p></div>
            <div className="rounded-3xl bg-white/10 p-5 backdrop-blur"><p className="text-3xl font-extrabold">{tags.length - 1}</p><p className="text-sm text-yellow-100">Categories</p></div>
            <div className="rounded-3xl bg-white/10 p-5 backdrop-blur"><p className="text-3xl font-extrabold">{filtered.length}</p><p className="text-sm text-yellow-100">Matching Cities</p></div>
          </div>
        </section>

        {/* AI Budget Matcher */}
        <Card className="rounded-[2rem] border border-yellow-300/40 bg-gradient-to-br from-white/90 to-amber-50/90 shadow-xl backdrop-blur-xl">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col gap-8 md:flex-row md:items-center">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-6 w-6 text-amber-500" />
                  <h2 className="text-2xl font-extrabold tracking-tight text-neutral-900">Smart Trip Matcher</h2>
                </div>
                <p className="text-neutral-600">Enter your total budget and days, and we'll suggest the best destination for your trip based on estimated daily costs and ratings.</p>
                <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <Input type="number" value={totalBudget} onChange={(e) => setTotalBudget(e.target.value)} placeholder="Total Budget (₹)" className="h-12 rounded-2xl bg-white/80" />
                  <Input type="number" value={totalDays} onChange={(e) => setTotalDays(e.target.value)} placeholder="Number of Days" className="h-12 rounded-2xl bg-white/80" />
                  <Button onClick={handleSuggest} className="h-12 rounded-2xl premium-button px-8">Suggest Trip</Button>
                </div>
              </div>
              
              {suggestedPlace && (
                <div className="flex-1 rounded-[1.5rem] border border-amber-200 bg-white p-5 shadow-lg">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-600">Top Match For You</p>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-extrabold">{suggestedPlace.city}</h3>
                      <p className="text-sm text-muted-foreground">{suggestedPlace.state}</p>
                    </div>
                    <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">{suggestedPlace.tag}</Badge>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-1.5"><IndianRupee className="h-4 w-4 text-muted-foreground"/> {suggestedPlace.price}</div>
                    <div className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-muted-foreground"/> {suggestedPlace.bestTime}</div>
                  </div>
                  <Button asChild className="mt-5 w-full rounded-xl" variant="outline"><Link href={`/itinerary-builder?city=${suggestedPlace.id}`}>Plan trip to {suggestedPlace.city}</Link></Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Search & filter */}
        <section className="sticky top-20 z-20 rounded-[2rem] border premium-glass p-4 shadow-xl backdrop-blur">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search city, state or activity type..." className="h-12 rounded-2xl bg-background" />
            <Input type="number" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} placeholder="Max ₹ / day" className="h-12 w-36 rounded-2xl bg-background" />
            <select value={tag} onChange={(e) => setTag(e.target.value)} className="h-12 rounded-2xl border bg-background px-4 text-sm">
              {tags.map((t) => <option key={t} value={t}>{t === "All" ? "All categories" : t}</option>)}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <button key={t} onClick={() => setTag(t)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${tag === t ? "bg-amber-400 text-black shadow-md" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>{t}</button>
            ))}
          </div>
        </section>

        {/* City grid */}
        {filtered.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed premium-glass p-12 text-center"><h2 className="text-2xl font-bold">No cities found</h2><p className="mt-2 text-muted-foreground">Try increasing your daily budget or changing your search.</p></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((place) => (
              <div key={place.id} className="group relative overflow-hidden rounded-[2rem] border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-2xl dark:bg-background">
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-yellow-100 opacity-50 transition group-hover:scale-150 dark:bg-yellow-900/20" />
                <div className="relative">
                  <Badge variant="secondary" className="rounded-full">{place.tag}</Badge>
                  <h3 className="mt-4 text-xl font-extrabold">{place.city}</h3>
                  <p className="text-sm text-muted-foreground">{place.state}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Budget</p><p className="text-sm font-bold text-amber-600">{place.price}</p></div>
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Duration</p><p className="text-sm font-bold">{place.days}</p></div>
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Rating</p><p className="text-sm font-bold">⭐ {place.rating}</p></div>
                    <div className="rounded-2xl bg-muted/50 p-3"><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Best Time</p><p className="text-sm font-bold">{place.bestTime}</p></div>
                  </div>
                  <Button asChild className="mt-5 w-full rounded-xl premium-button"><Link href={`/itinerary-builder?city=${place.id}`}>Plan Trip →</Link></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
