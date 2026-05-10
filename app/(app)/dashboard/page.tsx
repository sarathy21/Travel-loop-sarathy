"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getDashboardData, type DashboardData } from "@/actions/dashboard";
import { WelcomeHero } from "@/components/dashboard/WelcomeHero";
import { BudgetSummary } from "@/components/dashboard/BudgetSummary";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentTrips } from "@/components/dashboard/RecentTrips";
import { TravelHighlights } from "@/components/dashboard/TravelHighlights";
import { DestinationHighlights } from "@/components/dashboard/DestinationHighlights";
import { EmptyDashboard } from "@/components/dashboard/EmptyDashboard";

export default function DashboardPage() {
  const { user } = useUser();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    setError(false);
    getDashboardData()
      .then((d) => { setData(d); setError(false); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  // Loading skeleton
  if (loading) {
    return (
      <main className="min-h-screen premium-page-bg">
        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
          <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
            <div className="h-80 rounded-[2rem] bg-muted animate-pulse" />
            <div className="h-80 rounded-[2rem] bg-muted animate-pulse" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1,2,3,4].map(i => <div key={i} className="h-40 rounded-3xl bg-muted animate-pulse" />)}
          </div>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-28 rounded-3xl bg-muted animate-pulse" />)}
          </div>
        </div>
      </main>
    );
  }

  // DB error — friendly retry UI
  if (error) {
    return (
      <main className="min-h-screen premium-page-bg">
        <div className="mx-auto max-w-2xl space-y-6 px-5 py-20">
          <div className="rounded-[2rem] border-2 border-dashed border-amber-300 bg-white/80 p-10 text-center shadow-lg backdrop-blur">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-4xl">⏳</div>
            <h2 className="text-2xl font-extrabold">Database is waking up...</h2>
            <p className="mt-3 max-w-md mx-auto text-muted-foreground">
              Your Neon database is on a free tier and goes to sleep after inactivity. It usually takes 3-5 seconds to wake up. Click retry!
            </p>
            <Button onClick={fetchData} className="mt-6 rounded-2xl premium-button px-8">
              Retry Connection
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const d = data!;
  const hasTrips = d.totalTrips > 0;

  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <WelcomeHero data={d} userName={user?.firstName ?? null} />

        {hasTrips ? (
          <>
            <BudgetSummary data={d} />
            <QuickActions />
            <RecentTrips trips={d.recentTrips} />
            <TravelHighlights />
            <DestinationHighlights />
          </>
        ) : (
          <>
            <EmptyDashboard />
            <QuickActions />
            <TravelHighlights />
            <DestinationHighlights />
          </>
        )}
      </div>

      {/* Floating FAB */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button asChild size="lg" className="rounded-2xl premium-button shadow-2xl">
          <Link href="/create-trip">+ Plan a Trip</Link>
        </Button>
      </div>
    </main>
  );
}
