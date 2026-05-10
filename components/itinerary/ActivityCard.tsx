"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deleteActivity } from "@/actions/activities";
import type { ActivitySummary } from "@/types/stops";
import { Badge } from "@/components/ui/badge";

/** Category → colour mapping for visual distinction */
const CATEGORY_COLORS: Record<string, string> = {
  Sightseeing: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "Food & Dining": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Adventure: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  Shopping: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  Transport: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
  Accommodation: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  Culture: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Nightlife: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  Wellness: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  Other: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
};

interface ActivityCardProps {
  activity: ActivitySummary;
}

export function ActivityCard({ activity }: ActivityCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteActivity(activity.id);
    if (result.success) {
      toast.success("Activity removed");
      router.refresh();
    } else {
      toast.error("Delete failed", { description: result.error });
    }
    setDeleting(false);
  }

  const colorClass =
    CATEGORY_COLORS[activity.category] ?? CATEGORY_COLORS["Other"];

  return (
    <div className="group flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2 transition-colors hover:bg-muted/50">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Tag className="h-3.5 w-3.5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{activity.activityName}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 border-0 ${colorClass}`}
            >
              {activity.category}
            </Badge>
            {activity.estimatedCost && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <IndianRupee className="h-3 w-3" />
                {parseFloat(activity.estimatedCost).toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleDelete}
        disabled={deleting}
        className="shrink-0 rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 disabled:opacity-50"
        aria-label="Delete activity"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
