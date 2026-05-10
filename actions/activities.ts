"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { createActivitySchema, updateActivitySchema } from "@/lib/validation";

// ─── Helpers ─────────────────────────────────────────────────

async function verifyActivityOwnership(activityId: string, userId: string) {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: {
      tripStop: {
        include: { trip: { select: { clerkUserId: true, id: true } } },
      },
    },
  });
  if (!activity) return { ok: false as const, error: "Activity not found" };
  if (activity.tripStop.trip.clerkUserId !== userId)
    return { ok: false as const, error: "You do not own this trip" };
  return { ok: true as const, activity };
}

// ─── Actions ─────────────────────────────────────────────────

/**
 * Create a new activity for a stop.
 */
export async function createActivity(
  formData: Record<string, string | undefined>
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = createActivitySchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = Object.values(
      parsed.error.flatten().fieldErrors
    ).flat()[0];
    return { success: false, error: firstError ?? "Invalid activity data" };
  }

  const { stopId, activityName, category, estimatedCost } = parsed.data;

  // Verify ownership through stop → trip
  const stop = await prisma.tripStop.findUnique({
    where: { id: stopId },
    include: { trip: { select: { clerkUserId: true, id: true } } },
  });

  if (!stop) return { success: false, error: "Stop not found" };
  if (stop.trip.clerkUserId !== userId)
    return { success: false, error: "You do not own this trip" };

  try {
    await prisma.activity.create({
      data: {
        stopId,
        activityName,
        category,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
      },
    });

    revalidatePath(`/trips/${stop.trip.id}`);
    return { success: true };
  } catch (err) {
    console.error("[createActivity]", err);
    return { success: false, error: "Failed to create activity" };
  }
}

/**
 * Update an activity.
 */
export async function updateActivity(
  activityId: string,
  formData: Record<string, string | undefined | null>
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyActivityOwnership(activityId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  const parsed = updateActivitySchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = Object.values(
      parsed.error.flatten().fieldErrors
    ).flat()[0];
    return { success: false, error: firstError ?? "Invalid data" };
  }

  const { activityName, category, estimatedCost } = parsed.data;

  try {
    await prisma.activity.update({
      where: { id: activityId },
      data: {
        ...(activityName !== undefined && { activityName }),
        ...(category !== undefined && { category }),
        ...(estimatedCost !== undefined && {
          estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
        }),
      },
    });

    revalidatePath(
      `/trips/${ownership.activity.tripStop.trip.id}`
    );
    return { success: true };
  } catch (err) {
    console.error("[updateActivity]", err);
    return { success: false, error: "Failed to update activity" };
  }
}

/**
 * Delete an activity.
 */
export async function deleteActivity(
  activityId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyActivityOwnership(activityId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  try {
    await prisma.activity.delete({ where: { id: activityId } });
    revalidatePath(
      `/trips/${ownership.activity.tripStop.trip.id}`
    );
    return { success: true };
  } catch (err) {
    console.error("[deleteActivity]", err);
    return { success: false, error: "Failed to delete activity" };
  }
}
