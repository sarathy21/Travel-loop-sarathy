import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { updateTripSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/trips/[id]
 * Fetch a single trip by ID (ownership verified).
 */
export async function GET(_req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to view this trip" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        _count: { select: { stops: true, expenses: true } },
        stops: { orderBy: { stopOrder: "asc" } },
      },
    });

    if (!trip) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Trip not found" },
        { status: 404 }
      );
    }

    if (trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...trip,
        budget: trip.budget?.toString() ?? null,
        startDate: trip.startDate.toISOString(),
        endDate: trip.endDate.toISOString(),
        createdAt: trip.createdAt.toISOString(),
        updatedAt: trip.updatedAt.toISOString(),
        stops: trip.stops.map((s) => ({
          ...s,
          arrivalDate: s.arrivalDate.toISOString(),
          departureDate: s.departureDate.toISOString(),
          createdAt: s.createdAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
        })),
      },
    });
  } catch (err) {
    console.error("[GET /api/trips/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch trip" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/trips/[id]
 * Update a trip (ownership verified).
 */
export async function PUT(req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to update this trip" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    // Verify ownership
    const existing = await prisma.trip.findUnique({
      where: { id },
      select: { clerkUserId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Trip not found" },
        { status: 404 }
      );
    }

    if (existing.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = updateTripSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: "Invalid update data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { title, description, budget, startDate, endDate } = parsed.data;

    const updated = await prisma.trip.update({
      where: { id },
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

    return NextResponse.json({
      success: true,
      data: {
        ...updated,
        budget: updated.budget?.toString() ?? null,
        startDate: updated.startDate.toISOString(),
        endDate: updated.endDate.toISOString(),
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("[PUT /api/trips/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to update trip" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/trips/[id]
 * Delete a trip (cascading to stops, activities, expenses).
 */
export async function DELETE(_req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to delete this trip" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const existing = await prisma.trip.findUnique({
      where: { id },
      select: { clerkUserId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Trip not found" },
        { status: 404 }
      );
    }

    if (existing.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    await prisma.trip.delete({ where: { id } });

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("[DELETE /api/trips/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to delete trip" },
      { status: 500 }
    );
  }
}
