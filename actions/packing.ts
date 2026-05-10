"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

// ─── Helpers ──────────────────────────────────────────────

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

// ─── Actions ──────────────────────────────────────────────

export async function listPackingItems(tripId: string) {
  const { userId } = await auth();
  if (!userId) return [];

  const ownership = await verifyTripOwnership(tripId, userId);
  if (!ownership.ok) return [];

  const items = await prisma.packingItem.findMany({
    where: { tripId },
    orderBy: [{ isPacked: "asc" }, { createdAt: "desc" }],
  });

  return items.map((i) => ({
    id: i.id,
    tripId: i.tripId,
    name: i.name,
    quantity: i.quantity,
    isPacked: i.isPacked,
    category: i.category,
    createdAt: i.createdAt.toISOString(),
  }));
}

export async function createPackingItem(data: {
  tripId: string;
  name: string;
  quantity?: number;
  category?: string;
}): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyTripOwnership(data.tripId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  try {
    await prisma.packingItem.create({
      data: {
        tripId: data.tripId,
        name: data.name,
        quantity: data.quantity ?? 1,
        category: data.category || "Other",
      },
    });

    revalidatePath("/checklist");
    return { success: true };
  } catch (err) {
    console.error("[createPackingItem]", err);
    return { success: false, error: "Failed to add item" };
  }
}

export async function togglePackingItem(
  itemId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const item = await prisma.packingItem.findUnique({
    where: { id: itemId },
    include: { trip: { select: { clerkUserId: true } } },
  });

  if (!item) return { success: false, error: "Item not found" };
  if (item.trip.clerkUserId !== userId)
    return { success: false, error: "Unauthorized" };

  try {
    await prisma.packingItem.update({
      where: { id: itemId },
      data: { isPacked: !item.isPacked },
    });

    revalidatePath("/checklist");
    return { success: true };
  } catch (err) {
    console.error("[togglePackingItem]", err);
    return { success: false, error: "Failed to toggle item" };
  }
}

export async function deletePackingItem(
  itemId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const item = await prisma.packingItem.findUnique({
    where: { id: itemId },
    include: { trip: { select: { clerkUserId: true } } },
  });

  if (!item) return { success: false, error: "Item not found" };
  if (item.trip.clerkUserId !== userId)
    return { success: false, error: "Unauthorized" };

  try {
    await prisma.packingItem.delete({ where: { id: itemId } });
    revalidatePath("/checklist");
    return { success: true };
  } catch (err) {
    console.error("[deletePackingItem]", err);
    return { success: false, error: "Failed to delete item" };
  }
}
