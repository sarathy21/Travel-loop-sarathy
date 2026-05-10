import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  IndianRupee,
  MapPin,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ItineraryTimeline } from "@/components/itinerary/ItineraryTimeline";
import { AddStopForm } from "@/components/itinerary/AddStopForm";
import type { StopSummary } from "@/types/stops";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({
    where: { id },
    select: { title: true },
  });

  return {
    title: trip ? `${trip.title} — Traveloop` : "Trip Not Found",
    description: trip
      ? `Itinerary for ${trip.title}`
      : "This trip could not be found.",
  };
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function durationDays(start: Date, end: Date) {
  const ms = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export default async function TripDetailPage({ params }: PageProps) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      stops: {
        orderBy: { stopOrder: "asc" },
        include: {
          activities: { orderBy: { createdAt: "asc" } },
        },
      },
      _count: { select: { stops: true, expenses: true } },
    },
  });

  if (!trip || trip.clerkUserId !== userId) {
    notFound();
  }

  const days = durationDays(trip.startDate, trip.endDate);

  // Calculate total estimated cost from all activities
  const totalEstimatedCost = trip.stops.reduce(
    (sum, stop) =>
      sum +
      stop.activities.reduce(
        (s, a) => s + (a.estimatedCost ? Number(a.estimatedCost) : 0),
        0
      ),
    0
  );

  // Serialise stops for client components
  const stops: StopSummary[] = trip.stops.map((s) => ({
    id: s.id,
    tripId: s.tripId,
    cityName: s.cityName,
    country: s.country,
    arrivalDate: s.arrivalDate.toISOString(),
    departureDate: s.departureDate.toISOString(),
    stopOrder: s.stopOrder,
    createdAt: s.createdAt.toISOString(),
    activities: s.activities.map((a) => ({
      id: a.id,
      stopId: a.stopId,
      activityName: a.activityName,
      category: a.category,
      estimatedCost: a.estimatedCost?.toString() ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Button variant="ghost" size="sm" asChild className="gap-1.5">
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Back to trips
        </Link>
      </Button>

      {/* Trip header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {trip.title}
            </h1>
            {trip.description && (
              <p className="mt-1 text-sm text-muted-foreground">
                {trip.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {days} <span className="text-base font-normal text-muted-foreground">{days === 1 ? "day" : "days"}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatDate(trip.startDate)} — {formatDate(trip.endDate)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <MapPin className="h-4 w-4" />
              Stops
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{trip._count.stops}</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {trip._count.stops === 0
                ? "Add your first stop"
                : "destinations planned"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <IndianRupee className="h-4 w-4" />
              Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {trip.budget
                ? `₹${Number(trip.budget).toLocaleString("en-IN")}`
                : "—"}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              trip budget
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <IndianRupee className="h-4 w-4" />
              Est. Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {totalEstimatedCost > 0
                ? `₹${totalEstimatedCost.toLocaleString("en-IN")}`
                : "—"}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              from activities
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Itinerary timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Itinerary</h2>
          <Badge variant="secondary">
            {stops.length} {stops.length === 1 ? "stop" : "stops"}
          </Badge>
        </div>

        {stops.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mt-3 text-base font-semibold">No stops yet</h3>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Add your first destination to start building your itinerary.
            </p>
          </div>
        ) : (
          <ItineraryTimeline stops={stops} />
        )}

        {/* Add stop form */}
        <AddStopForm tripId={trip.id} />
      </div>
    </div>
  );
}
