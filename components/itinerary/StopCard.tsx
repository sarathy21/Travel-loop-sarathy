"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { deleteStop } from "@/actions/stops";
import type { StopSummary } from "@/types/stops";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ActivityCard } from "@/components/itinerary/ActivityCard";
import { AddActivityForm } from "@/components/itinerary/AddActivityForm";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function durationDays(arrival: string, departure: string) {
  const ms = new Date(departure).getTime() - new Date(arrival).getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

interface StopCardProps {
  stop: StopSummary;
  index: number;
  isLast: boolean;
}

export function StopCard({ stop, index, isLast }: StopCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(true);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const days = durationDays(stop.arrivalDate, stop.departureDate);
  const totalCost = stop.activities.reduce(
    (sum, a) => sum + (a.estimatedCost ? parseFloat(a.estimatedCost) : 0),
    0
  );

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteStop(stop.id);
    if (result.success) {
      toast.success("Stop removed", {
        description: `${stop.cityName} removed from itinerary.`,
      });
      router.refresh();
    } else {
      toast.error("Delete failed", { description: result.error });
    }
    setDeleting(false);
  }

  return (
    <div className="relative">
      {/* Timeline connector */}
      <div className="absolute left-5 top-0 bottom-0 flex flex-col items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background text-sm font-bold text-primary z-10">
          {index + 1}
        </div>
        {!isLast && (
          <div className="flex-1 w-0.5 bg-gradient-to-b from-primary/40 to-primary/10" />
        )}
      </div>

      {/* Card content */}
      <div className="ml-14 pb-8">
        <div className="rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 p-4 pb-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-semibold">
                  {stop.cityName}
                </h3>
                <Badge variant="secondary" className="text-xs">
                  {stop.country}
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" />
                  {formatDate(stop.arrivalDate)} — {formatDate(stop.departureDate)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {days} {days === 1 ? "day" : "days"}
                </span>
                {totalCost > 0 && (
                  <span className="flex items-center gap-0.5">
                    <IndianRupee className="h-3 w-3" />
                    {totalCost.toLocaleString("en-IN")} est.
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setExpanded(!expanded)}
                aria-label={expanded ? "Collapse" : "Expand"}
              >
                {expanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={handleDelete}
                disabled={deleting}
                aria-label="Delete stop"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Expanded content */}
          {expanded && (
            <div className="border-t px-4 py-3 space-y-3">
              {/* Activities */}
              {stop.activities.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Activities ({stop.activities.length})
                  </p>
                  {stop.activities.map((activity) => (
                    <ActivityCard key={activity.id} activity={activity} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic py-1">
                  No activities added yet.
                </p>
              )}

              {/* Add activity toggle */}
              {showActivityForm ? (
                <div className="space-y-2">
                  <AddActivityForm stopId={stop.id} />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => setShowActivityForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setShowActivityForm(true)}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Activity
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
