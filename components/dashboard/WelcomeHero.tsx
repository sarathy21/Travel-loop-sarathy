import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardData } from "@/actions/dashboard";

interface WelcomeHeroProps {
  data: DashboardData;
  userName: string | null;
}

export function WelcomeHero({ data, userName }: WelcomeHeroProps) {
  const greeting = userName ? `Welcome back, ${userName}!` : "Welcome back!";

  // Upcoming trip countdown
  let countdownText = "";
  let countdownTrip = "";
  if (data.upcomingTrip) {
    const days = Math.ceil(
      (new Date(data.upcomingTrip.startDate).getTime() - Date.now()) / 86400000
    );
    countdownTrip = data.upcomingTrip.title;
    countdownText =
      days <= 0
        ? "starts today!"
        : days === 1
          ? "starts tomorrow!"
          : `starts in ${days} days`;
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
      <Card className="premium-hero relative overflow-hidden rounded-[2rem] border-0 text-white shadow-2xl">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-28 left-12 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="absolute right-12 top-24 hidden h-40 w-40 rounded-full border border-white/20 lg:block" />

        <CardContent className="relative p-8 md:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">
              Personalized Travel Planner
            </Badge>
            {data.upcomingTrip && (
              <Badge className="rounded-full bg-emerald-400/20 px-4 py-2 text-emerald-100 hover:bg-emerald-400/20 border-0">
                🔥 Trip coming up!
              </Badge>
            )}
          </div>

          <h2 className="mt-7 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            {greeting}
          </h2>

          {data.upcomingTrip ? (
            <p className="mt-4 max-w-2xl text-base leading-8 text-yellow-100 md:text-lg">
              Your trip <span className="font-bold text-white">{countdownTrip}</span>{" "}
              {countdownText} — keep planning or explore new destinations.
            </p>
          ) : (
            <p className="mt-4 max-w-2xl text-base leading-8 text-yellow-100 md:text-lg">
              Plan beautiful trips with routes, cities, budget and activities
              — all in one dashboard.
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="rounded-2xl bg-white px-6 text-amber-700 shadow-lg hover:bg-yellow-50"
            >
              <Link href="/create-trip">Start New Trip</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-2xl border-white/30 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/cities">Explore Destinations</Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
              <p className="text-3xl font-extrabold">{data.totalTrips}</p>
              <p className="mt-1 text-sm text-yellow-100">
                {data.totalTrips === 1 ? "Trip created" : "Trips created"}
              </p>
            </div>
            <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
              <p className="text-3xl font-extrabold">{data.totalStops}</p>
              <p className="mt-1 text-sm text-yellow-100">Stops planned</p>
            </div>
            <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
              <p className="text-3xl font-extrabold">
                {data.totalBudget > 0
                  ? `₹${Math.round(data.totalBudget / 1000)}K`
                  : "—"}
              </p>
              <p className="mt-1 text-sm text-yellow-100">Total budget</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Side card — upcoming trip or inspiration */}
      <Card className="premium-card relative overflow-hidden rounded-[2rem] border shadow-xl">
        <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-yellow-100/70 dark:bg-yellow-900/20" />

        <CardContent className="relative p-6">
          {data.upcomingTrip ? (
            <>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Next Trip</h3>
                  <p className="text-sm text-muted-foreground">
                    {data.upcomingTrip.title}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="rounded-full px-3 py-1 border-emerald-300 bg-emerald-50 text-emerald-700"
                >
                  Upcoming
                </Badge>
              </div>

              <div className="rounded-3xl border bg-gradient-to-br from-muted to-background p-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Starts</p>
                    <p className="mt-1 font-bold">
                      {new Date(data.upcomingTrip.startDate).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short" }
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Ends</p>
                    <p className="mt-1 font-bold">
                      {new Date(data.upcomingTrip.endDate).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short" }
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Stops</p>
                    <p className="mt-1 font-bold">
                      {data.upcomingTrip.stopCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Budget</p>
                    <p className="mt-1 font-bold">
                      {data.upcomingTrip.budget
                        ? `₹${Number(data.upcomingTrip.budget).toLocaleString("en-IN")}`
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Countdown ring */}
              <div className="mt-5 flex items-center gap-4 rounded-3xl border bg-background p-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 text-xl font-extrabold text-black shadow-md">
                  {Math.max(
                    0,
                    Math.ceil(
                      (new Date(data.upcomingTrip.startDate).getTime() -
                        Date.now()) /
                        86400000
                    )
                  )}
                </div>
                <div>
                  <p className="font-bold">Days to go</p>
                  <p className="text-sm text-muted-foreground">
                    Until {data.upcomingTrip.title}
                  </p>
                </div>
              </div>

              <Button
                asChild
                className="mt-5 h-12 w-full rounded-2xl"
              >
                <Link href={`/trips/${data.upcomingTrip.id}`}>
                  View Trip Details
                </Link>
              </Button>
            </>
          ) : (
            <>
              <div className="mb-5">
                <h3 className="text-xl font-bold">Trip Route Preview</h3>
                <p className="text-sm text-muted-foreground">
                  Plan your next adventure
                </p>
              </div>

              <div className="rounded-3xl border bg-gradient-to-br from-muted to-background p-5">
                <p className="text-sm font-medium text-muted-foreground">
                  Suggested route
                </p>
                <div className="mt-5 space-y-4">
                  {[
                    { n: "Munnar", d: "Tea gardens and hills" },
                    { n: "Alleppey", d: "Backwaters and houseboat" },
                    { n: "Kochi", d: "Culture and city walk" },
                  ].map((stop, i) => (
                    <div key={stop.n}>
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                            i === 0
                              ? "bg-yellow-500"
                              : i === 1
                                ? "bg-indigo-600"
                                : "bg-slate-900"
                          }`}
                        >
                          {i + 1}
                        </div>
                        <div>
                          <p className="font-bold leading-tight">{stop.n}</p>
                          <p className="text-xs text-muted-foreground">
                            {stop.d}
                          </p>
                        </div>
                      </div>
                      {i < 2 && (
                        <div className="ml-5 h-6 w-px bg-border" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <Button asChild className="mt-5 h-12 w-full rounded-2xl">
                <Link href="/create-trip">Start Planning</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
