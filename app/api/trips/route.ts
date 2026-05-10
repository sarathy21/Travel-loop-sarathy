import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createTripSchema } from "@/lib/validation";

/**
 * GET /api/trips
 * Fetch all trips belonging to the authenticated user.
 */
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to view your trips" },
        { status: 401 }
      );
    }

    const trips = await prisma.trip.findMany({
      where: { clerkUserId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { stops: true, expenses: true },
        },
      },
    });

    // Serialise Decimal / Date fields
    const serialised = trips.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      budget: t.budget?.toString() ?? null,
      startDate: t.startDate.toISOString(),
      endDate: t.endDate.toISOString(),
      clerkUserId: t.clerkUserId,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      _count: t._count,
    }));

    return NextResponse.json({ success: true, data: serialised });
  } catch (err) {
    console.error("[GET /api/trips]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch trips" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/trips
 * Create a new trip for the authenticated user.
 */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to create a trip" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createTripSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: "Invalid trip data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { title, description, budget, startDate, endDate } = parsed.data;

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

    return NextResponse.json(
      {
        success: true,
        data: {
          ...trip,
          budget: trip.budget?.toString() ?? null,
          startDate: trip.startDate.toISOString(),
          endDate: trip.endDate.toISOString(),
          createdAt: trip.createdAt.toISOString(),
          updatedAt: trip.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/trips]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to create trip" },
      { status: 500 }
    );
  }
}
