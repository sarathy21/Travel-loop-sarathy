"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { createTripSchema, updateTripSchema } from "@/lib/validation";
import type { TripSummary } from "@/types/trips";

/**
 * Fetch all trips for the currently authenticated user.
 */
export async function listTrips(): Promise<TripSummary[]> {
  const { userId } = await auth();

  if (!userId) {
    return [];
  }

  const trips = await prisma.trip.findMany({
    where: { clerkUserId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { stops: true, expenses: true } },
    },
  });

  return trips.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    budget: t.budget?.toString() ?? null,
    startDate: t.startDate.toISOString(),
    endDate: t.endDate.toISOString(),
    createdAt: t.createdAt.toISOString(),
  }));
}

/**
 * Create a new trip via server action.
 * Returns { success, error? } so the client can show toasts.
 */
export async function createTrip(
  formData: Record<string, string | undefined>
): Promise<{ success: boolean; error?: string; tripId?: string }> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, error: "You must be signed in to create a trip" };
  }

  const parsed = createTripSchema.safeParse(formData);

  if (!parsed.success) {
    const firstError = Object.values(
      parsed.error.flatten().fieldErrors
    ).flat()[0];
    return {
      success: false,
      error: firstError ?? "Invalid trip data",
    };
  }

  const { title, description, budget, startDate, endDate } = parsed.data;

  try {
    await prisma.user.upsert({
      where: { clerkId: userId },
      update: {},
      create: { clerkId: userId },
    });

    const trip = await prisma.trip.create({
      data: {
        clerkUserId: userId,
        title,
        description: description || null,
        budget: budget ? parseFloat(budget) : null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });

    revalidatePath("/dashboard");

    return { success: true, tripId: trip.id };
  } catch (err) {
    console.error("[createTrip server action]", err);
    return { success: false, error: "Something went wrong creating the trip" };
  }
}

/**
 * Update an existing trip.
 */
export async function updateTrip(
  tripId: string,
  formData: Record<string, string | undefined | null>
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const existing = await prisma.trip.findUnique({
    where: { id: tripId },
    select: { clerkUserId: true },
  });

  if (!existing) {
    return { success: false, error: "Trip not found" };
  }

  if (existing.clerkUserId !== userId) {
    return { success: false, error: "You do not own this trip" };
  }

  const parsed = updateTripSchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = Object.values(
      parsed.error.flatten().fieldErrors
    ).flat()[0];
    return { success: false, error: firstError ?? "Invalid data" };
  }

  const { title, description, budget, startDate, endDate } = parsed.data;

  try {
    await prisma.trip.update({
      where: { id: tripId },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(budget !== undefined && {
          budget: budget ? parseFloat(budget) : null,
        }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
      },
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("[updateTrip server action]", err);
    return { success: false, error: "Failed to update trip" };
  }
}

/**
 * Delete a trip.
 */
export async function deleteTrip(
  tripId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const existing = await prisma.trip.findUnique({
    where: { id: tripId },
    select: { clerkUserId: true },
  });

  if (!existing) {
    return { success: false, error: "Trip not found" };
  }

  if (existing.clerkUserId !== userId) {
    return { success: false, error: "You do not own this trip" };
  }

  try {
    await prisma.trip.delete({ where: { id: tripId } });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("[deleteTrip server action]", err);
    return { success: false, error: "Failed to delete trip" };
  }
}

/**
 * Server action wrapper that creates a trip and redirects.
 * Used when you want a redirect after creation rather than a JSON response.
 */
export async function createTripAndRedirect(
  formData: Record<string, string | undefined>
) {
  const result = await createTrip(formData);
  if (result.success) {
    redirect("/dashboard");
  }
  return result;
}
