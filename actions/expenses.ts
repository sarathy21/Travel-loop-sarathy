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

export async function listExpenses(tripId: string) {
  const { userId } = await auth();
  if (!userId) return [];

  const ownership = await verifyTripOwnership(tripId, userId);
  if (!ownership.ok) return [];

  const expenses = await prisma.expense.findMany({
    where: { tripId },
    orderBy: { createdAt: "desc" },
  });

  return expenses.map((e) => ({
    id: e.id,
    tripId: e.tripId,
    title: e.title,
    amount: e.amount.toString(),
    currency: e.currency,
    category: e.category,
    paidBy: e.paidBy,
    createdAt: e.createdAt.toISOString(),
  }));
}

export async function createExpense(data: {
  tripId: string;
  title: string;
  amount: string;
  category?: string;
  paidBy?: string;
}): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const ownership = await verifyTripOwnership(data.tripId, userId);
  if (!ownership.ok) return { success: false, error: ownership.error };

  const amountNum = parseFloat(data.amount);
  if (isNaN(amountNum) || amountNum <= 0)
    return { success: false, error: "Invalid amount" };

  try {
    await prisma.expense.create({
      data: {
        tripId: data.tripId,
        title: data.title,
        amount: amountNum,
        currency: "INR",
        category: data.category || "Other",
        paidBy: data.paidBy || null,
      },
    });

    revalidatePath("/budget");
    return { success: true };
  } catch (err) {
    console.error("[createExpense]", err);
    return { success: false, error: "Failed to add expense" };
  }
}

export async function deleteExpense(
  expenseId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: { trip: { select: { clerkUserId: true } } },
  });

  if (!expense) return { success: false, error: "Expense not found" };
  if (expense.trip.clerkUserId !== userId)
    return { success: false, error: "Unauthorized" };

  try {
    await prisma.expense.delete({ where: { id: expenseId } });
    revalidatePath("/budget");
    return { success: true };
  } catch (err) {
    console.error("[deleteExpense]", err);
    return { success: false, error: "Failed to delete expense" };
  }
}
