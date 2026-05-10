"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export interface DashboardTrip {
  id: string;
  title: string;
  description: string | null;
  budget: string | null;
  startDate: string;
  endDate: string;
  stopCount: number;
  activityCount: number;
  expenseTotal: number;
}

export interface DashboardData {
  totalTrips: number;
  totalBudget: number;
  totalSpent: number;
  totalStops: number;
  totalActivities: number;
  packedItems: number;
  totalItems: number;
  recentTrips: DashboardTrip[];
  upcomingTrip: DashboardTrip | null;
}

/**
 * Single optimised query to fetch all dashboard data for the current user.
 */
export async function getDashboardData(): Promise<DashboardData> {
  const { userId } = await auth();

  const empty: DashboardData = {
    totalTrips: 0,
    totalBudget: 0,
    totalSpent: 0,
    totalStops: 0,
    totalActivities: 0,
    packedItems: 0,
    totalItems: 0,
    recentTrips: [],
    upcomingTrip: null,
  };

  if (!userId) return empty;

  try {
    const trips = await prisma.trip.findMany({
      where: { clerkUserId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        stops: {
          include: { _count: { select: { activities: true } } },
        },
        expenses: { select: { amount: true } },
        packingItems: { select: { isPacked: true } },
      },
    });

    if (trips.length === 0) return empty;

    let totalBudget = 0;
    let totalSpent = 0;
    let totalStops = 0;
    let totalActivities = 0;
    let packedItems = 0;
    let totalItems = 0;

    const mappedTrips: DashboardTrip[] = trips.map((t) => {
      const budget = t.budget ? Number(t.budget) : 0;
      const expenseTotal = t.expenses.reduce((s, e) => s + Number(e.amount), 0);
      const stopCount = t.stops.length;
      const activityCount = t.stops.reduce((s, stop) => s + stop._count.activities, 0);

      totalBudget += budget;
      totalSpent += expenseTotal;
      totalStops += stopCount;
      totalActivities += activityCount;
      packedItems += t.packingItems.filter((i) => i.isPacked).length;
      totalItems += t.packingItems.length;

      return {
        id: t.id,
        title: t.title,
        description: t.description,
        budget: t.budget?.toString() ?? null,
        startDate: t.startDate.toISOString(),
        endDate: t.endDate.toISOString(),
        stopCount,
        activityCount,
        expenseTotal,
      };
    });

    // Find the next upcoming trip (startDate in the future, closest first)
    const now = new Date();
    const upcoming = trips
      .filter((t) => t.startDate > now)
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())[0];

    const upcomingTrip = upcoming
      ? mappedTrips.find((m) => m.id === upcoming.id) ?? null
      : null;

    return {
      totalTrips: trips.length,
      totalBudget,
      totalSpent,
      totalStops,
      totalActivities,
      packedItems,
      totalItems,
      recentTrips: mappedTrips.slice(0, 3),
      upcomingTrip,
    };
  } catch (error) {
    console.error("getDashboardData failed", error);
    return empty;
  }
}
