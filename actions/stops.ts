"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { createStopSchema, updateStopSchema } from "@/lib/validation";
import type { StopSummary } from "@/types/stops";

// ─── Helpers ─────────────────────────────────────────────────

async function verifyTripOwnership(tripId: string, userId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    select: { clerkUserId: true },
  });
  if (!trip) return { ok: false as const, error: "Trip not found" };
  if (trip.clerkUserId !== userId)
    return { ok: false as const, error: "You do not own this trip" };
  return { ok: true as const };
}

async function verifyStopOwnership(stopId: string, userId: string) {
  const stop = await prisma.tripStop.findUnique({
    where: { id: stopId },
    include: { trip: { select: { clerkUserId: true } } },
  });
  if (!stop) return { ok: false as const, error: "Stop not found" };
  if (stop.trip.clerkUserId !== userId)
    return { ok: false as const, error: "You do not own this trip" };
  return { ok: true as const, stop };
}

// ─── Actions ─────────────────────────────────────────────────

/**
 * Fetch all stops for a trip, with activities nested.
 */
export async function listStops(tripId: string): Promise<StopSummary[]> {
  const { userId } = await auth();
  if (!userId) return [];

  const ownership = await verifyTripOwnership(tripId, userId);
  if (!ownership.ok) return [];

  const stops = await prisma.tripStop.findMany({
    where: { tripId },
    orderBy: { stopOrder: "asc" },
    include: {
      activities: { orderBy: { createdAt: "asc" } },
    },
  });

  return stops.map((s) => ({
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
}

/**
 * Create a new stop for a trip.
 */
export async function createStop(
  formData: Record<string, string | undefined>
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = createStopSchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = Object.values(
      parsed.error.flatten().fieldErrors
    ).flat()[0];
    return { success: false, error: firstError ?? "Invalid stop data" };
  }

  const { tripId, cityName, country, arrivalDate, departureDate, stopOrder } =
    parsed.data;

  const ownership = await verifyTripOwnership(tripId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  try {
    // Auto-calculate stopOrder if not provided
    let order = stopOrder;
    if (order === undefined) {
      const maxStop = await prisma.tripStop.findFirst({
        where: { tripId },
        orderBy: { stopOrder: "desc" },
        select: { stopOrder: true },
      });
      order = (maxStop?.stopOrder ?? -1) + 1;
    }

    await prisma.tripStop.create({
      data: {
        tripId,
        cityName,
        country,
        arrivalDate: new Date(arrivalDate),
        departureDate: new Date(departureDate),
        stopOrder: order,
      },
    });

    revalidatePath(`/trips/${tripId}`);
    return { success: true };
  } catch (err) {
    console.error("[createStop]", err);
    return { success: false, error: "Failed to create stop" };
  }
}

/**
 * Update a stop.
 */
export async function updateStop(
  stopId: string,
  formData: Record<string, string | undefined>
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyStopOwnership(stopId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  const parsed = updateStopSchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = Object.values(
      parsed.error.flatten().fieldErrors
    ).flat()[0];
    return { success: false, error: firstError ?? "Invalid data" };
  }

  const { cityName, country, arrivalDate, departureDate, stopOrder } =
    parsed.data;

  try {
    await prisma.tripStop.update({
      where: { id: stopId },
      data: {
        ...(cityName !== undefined && { cityName }),
        ...(country !== undefined && { country }),
        ...(arrivalDate && { arrivalDate: new Date(arrivalDate) }),
        ...(departureDate && { departureDate: new Date(departureDate) }),
        ...(stopOrder !== undefined && { stopOrder }),
      },
    });

    revalidatePath(`/trips/${ownership.stop.tripId}`);
    return { success: true };
  } catch (err) {
    console.error("[updateStop]", err);
    return { success: false, error: "Failed to update stop" };
  }
}

/**
 * Delete a stop.
 */
export async function deleteStop(
  stopId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyStopOwnership(stopId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  try {
    await prisma.tripStop.delete({ where: { id: stopId } });
    revalidatePath(`/trips/${ownership.stop.tripId}`);
    return { success: true };
  } catch (err) {
    console.error("[deleteStop]", err);
    return { success: false, error: "Failed to delete stop" };
  }
}

/**
 * Reorder stops by updating stopOrder for each stop.
 */
export async function reorderStops(
  tripId: string,
  stopIds: string[]
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyTripOwnership(tripId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  try {
    await prisma.$transaction(
      stopIds.map((id, index) =>
        prisma.tripStop.update({
          where: { id },
          data: { stopOrder: index },
        })
      )
    );

    revalidatePath(`/trips/${tripId}`);
    return { success: true };
  } catch (err) {
    console.error("[reorderStops]", err);
    return { success: false, error: "Failed to reorder stops" };
  }
}
