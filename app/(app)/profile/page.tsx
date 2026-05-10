"use client";

import { useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listTrips } from "@/actions/trips";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const [tripCount, setTripCount] = useState(0);

  useEffect(() => { listTrips().then((t) => setTripCount(t.length)); }, []);

  if (!isLoaded) {
    return <main className="min-h-screen premium-page-bg flex items-center justify-center"><div className="h-16 w-16 rounded-full bg-muted animate-pulse" /></main>;
  }

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-3xl space-y-8 px-5 py-8">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">Account</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Profile</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">Your travel identity and preferences.</p>
        </section>

        <Card className="rounded-[2rem] shadow-xl overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-yellow-400 to-amber-500" />
          <CardContent className="relative px-6 pb-6">
            <div className="-mt-12 flex items-end gap-5">
              {user?.imageUrl ? (
                <img src={user.imageUrl} alt="Profile" className="h-24 w-24 rounded-3xl border-4 border-white shadow-lg object-cover" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-yellow-400 to-amber-500 text-3xl font-bold text-white shadow-lg">
                  {user?.firstName?.[0] || "T"}
                </div>
              )}
              <div className="pb-1">
                <h2 className="text-2xl font-extrabold">{user?.fullName || "Traveler"}</h2>
                <p className="text-sm text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-[2rem] shadow-sm">
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-extrabold">{tripCount}</p>
              <p className="mt-1 text-sm text-muted-foreground">Trips Created</p>
            </CardContent>
          </Card>
          <Card className="rounded-[2rem] shadow-sm">
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-extrabold">20</p>
              <p className="mt-1 text-sm text-muted-foreground">Destinations Available</p>
            </CardContent>
          </Card>
          <Card className="rounded-[2rem] shadow-sm">
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-extrabold">🇮🇳</p>
              <p className="mt-1 text-sm text-muted-foreground">India Focus</p>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-[2rem] shadow-xl">
          <CardHeader><CardTitle>Account Details</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between rounded-2xl bg-muted/40 p-4"><span className="text-sm text-muted-foreground">Full Name</span><span className="font-medium">{user?.fullName || "—"}</span></div>
              <div className="flex justify-between rounded-2xl bg-muted/40 p-4"><span className="text-sm text-muted-foreground">Email</span><span className="font-medium">{user?.primaryEmailAddress?.emailAddress || "—"}</span></div>
              <div className="flex justify-between rounded-2xl bg-muted/40 p-4"><span className="text-sm text-muted-foreground">Joined</span><span className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "—"}</span></div>
              <div className="flex justify-between rounded-2xl bg-muted/40 p-4"><span className="text-sm text-muted-foreground">Language</span><span className="font-medium">English</span></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
