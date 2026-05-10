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

export async function listNotes(tripId: string) {
  const { userId } = await auth();
  if (!userId) return [];

  const ownership = await verifyTripOwnership(tripId, userId);
  if (!ownership.ok) return [];

  const notes = await prisma.tripNote.findMany({
    where: { tripId },
    orderBy: { createdAt: "desc" },
  });

  return notes.map((n) => ({
    id: n.id,
    tripId: n.tripId,
    content: n.content,
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
  }));
}

export async function createNote(data: {
  tripId: string;
  content: string;
}): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  if (!data.content.trim())
    return { success: false, error: "Note cannot be empty" };

  const ownership = await verifyTripOwnership(data.tripId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  try {
    await prisma.tripNote.create({
      data: { tripId: data.tripId, content: data.content.trim() },
    });

    revalidatePath("/notes");
    return { success: true };
  } catch (err) {
    console.error("[createNote]", err);
    return { success: false, error: "Failed to add note" };
  }
}

export async function updateNote(
  noteId: string,
  content: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const note = await prisma.tripNote.findUnique({
    where: { id: noteId },
    include: { trip: { select: { clerkUserId: true } } },
  });

  if (!note) return { success: false, error: "Note not found" };
  if (note.trip.clerkUserId !== userId)
    return { success: false, error: "Unauthorized" };

  try {
    await prisma.tripNote.update({
      where: { id: noteId },
      data: { content: content.trim() },
    });

    revalidatePath("/notes");
    return { success: true };
  } catch (err) {
    console.error("[updateNote]", err);
    return { success: false, error: "Failed to update note" };
  }
}

export async function deleteNote(
  noteId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const note = await prisma.tripNote.findUnique({
    where: { id: noteId },
    include: { trip: { select: { clerkUserId: true } } },
  });

  if (!note) return { success: false, error: "Note not found" };
  if (note.trip.clerkUserId !== userId)
    return { success: false, error: "Unauthorized" };

  try {
    await prisma.tripNote.delete({ where: { id: noteId } });
    revalidatePath("/notes");
    return { success: true };
  } catch (err) {
    console.error("[deleteNote]", err);
    return { success: false, error: "Failed to delete note" };
  }
}
