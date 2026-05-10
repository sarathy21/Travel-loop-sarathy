import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createStopSchema } from "@/lib/validation";

/**
 * GET /api/stops?tripId=xxx
 * Fetch all stops for a trip (ownership verified via trip.clerkUserId).
 */
export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to view stops" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const tripId = searchParams.get("tripId");

    if (!tripId) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "tripId query param is required" },
        { status: 400 }
      );
    }

    // Verify trip ownership
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      select: { clerkUserId: true },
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

    const stops = await prisma.tripStop.findMany({
      where: { tripId },
      orderBy: { stopOrder: "asc" },
      include: {
        activities: { orderBy: { createdAt: "asc" } },
      },
    });

    const serialised = stops.map((s) => ({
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

    return NextResponse.json({ success: true, data: serialised });
  } catch (err) {
    console.error("[GET /api/stops]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch stops" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/stops
 * Create a new stop for a trip.
 */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in to add stops" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createStopSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: "Invalid stop data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { tripId, cityName, country, arrivalDate, departureDate, stopOrder } =
      parsed.data;

    // Verify trip ownership
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      select: { clerkUserId: true },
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

    const stop = await prisma.tripStop.create({
      data: {
        tripId,
        cityName,
        country,
        arrivalDate: new Date(arrivalDate),
        departureDate: new Date(departureDate),
        stopOrder: order,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...stop,
          arrivalDate: stop.arrivalDate.toISOString(),
          departureDate: stop.departureDate.toISOString(),
          createdAt: stop.createdAt.toISOString(),
          updatedAt: stop.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/stops]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to create stop" },
      { status: 500 }
    );
  }
}
