import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createActivitySchema } from "@/lib/validation";

/**
 * GET /api/activities?stopId=xxx
 * Fetch all activities for a stop (ownership verified via stop→trip→clerkUserId).
 */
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
    const stopId = searchParams.get("stopId");

    if (!stopId) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "stopId query param is required" },
        { status: 400 }
      );
    }

    // Verify ownership through trip
    const stop = await prisma.tripStop.findUnique({
      where: { id: stopId },
      include: { trip: { select: { clerkUserId: true } } },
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

    const activities = await prisma.activity.findMany({
      where: { stopId },
      orderBy: { createdAt: "asc" },
    });

    const serialised = activities.map((a) => ({
      id: a.id,
      stopId: a.stopId,
      activityName: a.activityName,
      category: a.category,
      estimatedCost: a.estimatedCost?.toString() ?? null,
      createdAt: a.createdAt.toISOString(),
    }));

    return NextResponse.json({ success: true, data: serialised });
  } catch (err) {
    console.error("[GET /api/activities]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch activities" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/activities
 * Create a new activity for a stop.
 */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createActivitySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: "Invalid activity data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { stopId, activityName, category, estimatedCost } = parsed.data;

    // Verify ownership through trip
    const stop = await prisma.tripStop.findUnique({
      where: { id: stopId },
      include: { trip: { select: { clerkUserId: true } } },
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

    const activity = await prisma.activity.create({
      data: {
        stopId,
        activityName,
        category,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...activity,
          estimatedCost: activity.estimatedCost?.toString() ?? null,
          createdAt: activity.createdAt.toISOString(),
          updatedAt: activity.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/activities]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to create activity" },
      { status: 500 }
    );
  }
}
