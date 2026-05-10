import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { updateStopSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/stops/[id]
 */
export async function GET(_req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to view this stop" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const stop = await prisma.tripStop.findUnique({
      where: { id },
      include: {
        trip: { select: { clerkUserId: true } },
        activities: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!stop) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Stop not found" },
        { status: 404 }
      );
    }

    if (stop.trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: stop.id,
        tripId: stop.tripId,
        cityName: stop.cityName,
        country: stop.country,
        arrivalDate: stop.arrivalDate.toISOString(),
        departureDate: stop.departureDate.toISOString(),
        stopOrder: stop.stopOrder,
        createdAt: stop.createdAt.toISOString(),
        activities: stop.activities.map((a) => ({
          id: a.id,
          stopId: a.stopId,
          activityName: a.activityName,
          category: a.category,
          estimatedCost: a.estimatedCost?.toString() ?? null,
          createdAt: a.createdAt.toISOString(),
        })),
      },
    });
  } catch (err) {
    console.error("[GET /api/stops/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch stop" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/stops/[id]
 */
export async function PUT(req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const existing = await prisma.tripStop.findUnique({
      where: { id },
      include: { trip: { select: { clerkUserId: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Stop not found" },
        { status: 404 }
      );
    }

    if (existing.trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = updateStopSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: "Invalid data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { cityName, country, arrivalDate, departureDate, stopOrder } =
      parsed.data;

    const updated = await prisma.tripStop.update({
      where: { id },
      data: {
        ...(cityName !== undefined && { cityName }),
        ...(country !== undefined && { country }),
        ...(arrivalDate && { arrivalDate: new Date(arrivalDate) }),
        ...(departureDate && { departureDate: new Date(departureDate) }),
        ...(stopOrder !== undefined && { stopOrder }),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...updated,
        arrivalDate: updated.arrivalDate.toISOString(),
        departureDate: updated.departureDate.toISOString(),
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("[PUT /api/stops/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to update stop" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/stops/[id]
 */
export async function DELETE(_req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const existing = await prisma.tripStop.findUnique({
      where: { id },
      include: { trip: { select: { clerkUserId: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Stop not found" },
        { status: 404 }
      );
    }

    if (existing.trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    await prisma.tripStop.delete({ where: { id } });

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("[DELETE /api/stops/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to delete stop" },
      { status: 500 }
    );
  }
}
