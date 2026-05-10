import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { updateActivitySchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/activities/[id]
 */
export async function GET(_req: NextRequest, ctx: RouteContext) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Sign in" },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const activity = await prisma.activity.findUnique({
      where: { id },
      include: {
        tripStop: {
          include: { trip: { select: { clerkUserId: true } } },
        },
      },
    });

    if (!activity) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Activity not found" },
        { status: 404 }
      );
    }

    if (activity.tripStop.trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: activity.id,
        stopId: activity.stopId,
        activityName: activity.activityName,
        category: activity.category,
        estimatedCost: activity.estimatedCost?.toString() ?? null,
        createdAt: activity.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("[GET /api/activities/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch activity" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/activities/[id]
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

    const existing = await prisma.activity.findUnique({
      where: { id },
      include: {
        tripStop: {
          include: { trip: { select: { clerkUserId: true } } },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Activity not found" },
        { status: 404 }
      );
    }

    if (existing.tripStop.trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = updateActivitySchema.safeParse(body);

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

    const { activityName, category, estimatedCost } = parsed.data;

    const updated = await prisma.activity.update({
      where: { id },
      data: {
        ...(activityName !== undefined && { activityName }),
        ...(category !== undefined && { category }),
        ...(estimatedCost !== undefined && {
          estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...updated,
        estimatedCost: updated.estimatedCost?.toString() ?? null,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("[PUT /api/activities/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to update activity" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/activities/[id]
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

    const existing = await prisma.activity.findUnique({
      where: { id },
      include: {
        tripStop: {
          include: { trip: { select: { clerkUserId: true } } },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Activity not found" },
        { status: 404 }
      );
    }

    if (existing.tripStop.trip.clerkUserId !== userId) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "You do not own this trip" },
        { status: 403 }
      );
    }

    await prisma.activity.delete({ where: { id } });

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("[DELETE /api/activities/[id]]", err);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to delete activity" },
      { status: 500 }
    );
  }
}
