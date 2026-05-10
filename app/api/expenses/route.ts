import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import type { ExpenseCreateInput } from "@/types/expenses";

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const tripId = searchParams.get("tripId");

    if (!tripId) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "tripId is required" },
        { status: 400 }
      );
    }

    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      select: { clerkUserId: true },
    });

    if (!trip || trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Trip not found" },
        { status: 404 }
      );
    }

    const expenses = await prisma.expense.findMany({
      where: { tripId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: expenses });
  } catch (err) {
    console.error("[GET /api/expenses]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch expenses" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in" },
        { status: 401 }
      );
    }

    const body = (await request.json()) as ExpenseCreateInput;

    if (!body?.tripId || !body?.title || body.amount === undefined) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "tripId, title, and amount are required" },
        { status: 400 }
      );
    }

    const amount = Number(body.amount);
    if (!Number.isFinite(amount)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "amount must be a number" },
        { status: 400 }
      );
    }

    const trip = await prisma.trip.findUnique({
      where: { id: body.tripId },
      select: { clerkUserId: true },
    });

    if (!trip || trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Trip not found" },
        { status: 404 }
      );
    }

    const expense = await prisma.expense.create({
      data: {
        tripId: body.tripId,
        title: body.title,
        amount,
        currency: body.currency ?? "INR",
        category: body.category,
        paidBy: body.paidBy,
      },
    });

    return NextResponse.json({ success: true, data: expense }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/expenses]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to create expense" },
      { status: 500 }
    );
  }
}
