"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  IndianRupee,
  MapPin,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { deleteTrip } from "@/actions/trips";
import type { TripSummary } from "@/types/trips";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

/** Compute a human-readable status for the trip */
function getTripStatus(startDate: string, endDate: string) {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (now < start) {
    const days = Math.ceil(
      (start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      label: days === 1 ? "Starts tomorrow" : `In ${days} days`,
      variant: "secondary" as const,
    };
  }

  if (now >= start && now <= end) {
    return { label: "In progress", variant: "success" as const };
  }

  return { label: "Completed", variant: "outline" as const };
}

/** Format an ISO date as "Jun 12, 2026" */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Duration in days between two ISO dates */
function durationDays(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

interface TripCardProps {
  trip: TripSummary;
}

export function TripCard({ trip }: TripCardProps) {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const status = getTripStatus(trip.startDate, trip.endDate);
  const days = durationDays(trip.startDate, trip.endDate);

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteTrip(trip.id);

    if (result.success) {
      toast.success("Trip deleted", {
        description: `"${trip.title}" has been removed.`,
      });
      router.refresh();
    } else {
      toast.error("Delete failed", { description: result.error });
    }
    setDeleting(false);
    setShowMenu(false);
  }

  return (
    <Card className="group relative flex flex-col overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      {/* Gradient accent bar */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60 opacity-0 transition-opacity group-hover:opacity-100" />

      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
        <div className="min-w-0 flex-1 space-y-1">
          <Link
            href={`/trips/${trip.id}`}
            className="block truncate text-base font-semibold leading-tight hover:underline"
          >
            {trip.title}
          </Link>
          {trip.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {trip.description}
            </p>
          )}
        </div>

        {/* Context menu */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={() => setShowMenu(!showMenu)}
            aria-label="Trip options"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-8 z-50 min-w-[140px] rounded-md border bg-popover p-1 shadow-md animate-in fade-in-0 zoom-in-95">
                <button
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deleting ? "Deleting…" : "Delete trip"}
                </button>
              </div>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3 pb-4">
        {/* Date range */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5 shrink-0" />
          <span>
            {formatDate(trip.startDate)} — {formatDate(trip.endDate)}
          </span>
        </div>

        {/* Duration */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>
            {days} {days === 1 ? "day" : "days"}
          </span>
        </div>

        {/* Budget */}
        {trip.budget && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <IndianRupee className="h-3.5 w-3.5 shrink-0" />
            <span>
              ₹{parseFloat(trip.budget).toLocaleString("en-IN", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              })}{" "}
              budget
            </span>
          </div>
        )}
      </CardContent>

      <CardFooter className="border-t pt-3">
        <Badge variant={status.variant}>{status.label}</Badge>
      </CardFooter>
    </Card>
  );
}
