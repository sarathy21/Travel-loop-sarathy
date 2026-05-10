"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { regionalSelections } from "@/data/dashboardData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const activityData = [
  { id: 1, cityId: 1, name: "Tea Garden Visit", type: "Sightseeing", duration: "2 hours", cost: 500, time: "09:00 AM" },
  { id: 2, cityId: 1, name: "Echo Point", type: "Nature", duration: "1.5 hours", cost: 300, time: "12:00 PM" },
  { id: 3, cityId: 1, name: "Waterfall View", type: "Nature", duration: "2 hours", cost: 400, time: "03:00 PM" },
  { id: 4, cityId: 2, name: "Baga Beach Walk", type: "Beach", duration: "2 hours", cost: 300, time: "08:00 AM" },
  { id: 5, cityId: 2, name: "Fort Aguada Visit", type: "Heritage", duration: "2 hours", cost: 500, time: "11:00 AM" },
  { id: 6, cityId: 2, name: "Sunset Cruise", type: "Experience", duration: "3 hours", cost: 1500, time: "05:00 PM" },
  { id: 7, cityId: 3, name: "Hawa Mahal Visit", type: "Heritage", duration: "2 hours", cost: 400, time: "09:00 AM" },
  { id: 8, cityId: 3, name: "Amber Fort Tour", type: "Heritage", duration: "3 hours", cost: 800, time: "12:00 PM" },
  { id: 9, cityId: 4, name: "Botanical Garden", type: "Nature", duration: "2 hours", cost: 300, time: "10:00 AM" },
  { id: 10, cityId: 4, name: "Ooty Lake Boating", type: "Relax", duration: "1.5 hours", cost: 600, time: "03:00 PM" },
  { id: 11, cityId: 5, name: "River Rafting", type: "Adventure", duration: "3 hours", cost: 1200, time: "09:00 AM" },
  { id: 12, cityId: 5, name: "Ganga Aarti", type: "Spiritual", duration: "1 hour", cost: 0, time: "06:00 PM" },
  { id: 13, cityId: 6, name: "Coaker's Walk", type: "Nature", duration: "1.5 hours", cost: 200, time: "08:00 AM" },
  { id: 14, cityId: 7, name: "Solang Valley", type: "Adventure", duration: "4 hours", cost: 2000, time: "09:00 AM" },
  { id: 15, cityId: 8, name: "Taj Mahal Visit", type: "Heritage", duration: "3 hours", cost: 1100, time: "06:00 AM" },
  { id: 16, cityId: 9, name: "Ganga Boat Ride", type: "Spiritual", duration: "1.5 hours", cost: 400, time: "05:30 AM" },
];

type Activity = (typeof activityData)[number];

export default function ItineraryBuilderPage() {
  const searchParams = useSearchParams();
  const cityIdFromUrl = Number(searchParams.get("city")) || 1;
  const [selectedCityId, setSelectedCityId] = useState(cityIdFromUrl);
  const [selectedActivities, setSelectedActivities] = useState<Activity[]>([]);
  const [message, setMessage] = useState("");
  const selectedCity = regionalSelections.find((c) => c.id === selectedCityId);
  const availableActivities = useMemo(() => activityData.filter((a) => a.cityId === selectedCityId), [selectedCityId]);
  const totalCost = selectedActivities.reduce((s, a) => s + a.cost, 0);

  function addActivity(activity: Activity) {
    if (selectedActivities.some((i) => i.id === activity.id)) {
      setMessage(`${activity.name} already added.`); setTimeout(() => setMessage(""), 2500); return;
    }
    setSelectedActivities((p) => [...p, activity]);
    setMessage(`${activity.name} added to itinerary.`); setTimeout(() => setMessage(""), 2500);
  }

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Plan Activities</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Build your itinerary</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Select a city, add activities, view day-wise plan and estimate your activity cost.</p>
        </section>

        {message && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">{message}</div>}

        <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card className="rounded-[2rem] shadow-xl">
            <CardHeader><CardTitle>Select Destination</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <select value={selectedCityId} onChange={(e) => { setSelectedCityId(Number(e.target.value)); setSelectedActivities([]); }} className="h-12 w-full rounded-2xl border bg-background px-4 text-sm">
                {regionalSelections.map((city) => (<option key={city.id} value={city.id}>{city.city}, {city.state}</option>))}
              </select>
              <div className="rounded-3xl border bg-muted/40 p-5">
                <p className="text-sm text-muted-foreground">Selected City</p>
                <h2 className="mt-1 text-3xl font-extrabold">{selectedCity?.city}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{selectedCity?.state}, India</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-background p-4"><p className="text-xs text-muted-foreground">Budget</p><p className="font-bold">{selectedCity?.price}</p></div>
                  <div className="rounded-2xl bg-background p-4"><p className="text-xs text-muted-foreground">Best Time</p><p className="font-bold">{selectedCity?.bestTime}</p></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2rem] shadow-xl">
            <CardHeader><CardTitle>Available Activities</CardTitle></CardHeader>
            <CardContent>
              {availableActivities.length === 0 ? (
                <div className="rounded-3xl border border-dashed bg-muted/40 p-10 text-center">
                  <h3 className="text-xl font-bold">No activities listed</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Activities for this city will be added soon.</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {availableActivities.map((activity) => (
                    <div key={activity.id} className="rounded-3xl border bg-background p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                      <div className="flex items-start justify-between gap-3">
                        <div><h3 className="text-lg font-bold">{activity.name}</h3><p className="mt-1 text-sm text-muted-foreground">{activity.type}</p></div>
                        <Badge variant="secondary" className="rounded-full">Rs. {activity.cost}</Badge>
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Time</p><p className="font-bold">{activity.time}</p></div>
                        <div className="rounded-2xl bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Duration</p><p className="font-bold">{activity.duration}</p></div>
                      </div>
                      <Button onClick={() => addActivity(activity)} className="mt-5 w-full rounded-xl premium-button">Add to Itinerary</Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="rounded-[2rem] shadow-xl">
            <CardHeader><CardTitle>Day-wise Itinerary Preview</CardTitle></CardHeader>
            <CardContent>
              {selectedActivities.length === 0 ? (
                <div className="rounded-3xl border border-dashed bg-muted/40 p-10 text-center">
                  <h3 className="text-xl font-bold">No activities added</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Add activities from the list to build your itinerary.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedActivities.map((activity, index) => (
                    <div key={activity.id} className="flex gap-4 rounded-3xl border bg-background p-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-100 font-bold text-amber-700">{index + 1}</div>
                      <div className="flex-1">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div><h3 className="text-lg font-bold">{activity.name}</h3><p className="text-sm text-muted-foreground">{activity.time} · {activity.duration}</p></div>
                          <Button variant="outline" size="sm" onClick={() => setSelectedActivities((p) => p.filter((a) => a.id !== activity.id))} className="rounded-xl text-red-600 hover:text-red-700">Remove</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-[2rem] shadow-xl">
            <CardHeader><CardTitle>Cost Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-3xl bg-gradient-to-br from-yellow-400 to-amber-500 p-6 text-black">
                <p className="text-sm opacity-80">Activity Total</p>
                <h2 className="mt-2 text-4xl font-extrabold">Rs. {totalCost.toLocaleString("en-IN")}</h2>
                <p className="mt-2 text-sm opacity-80">{selectedActivities.length} activities selected</p>
              </div>
              <Button asChild className="h-12 w-full rounded-2xl"><Link href="/itinerary-view">View Itinerary</Link></Button>
              <Button asChild variant="outline" className="h-12 w-full rounded-2xl"><Link href="/budget">Check Budget</Link></Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
