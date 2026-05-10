import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  tripCount: number;
}

export function DashboardHeader({ tripCount }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Your Trips</h1>
        <p className="text-sm text-muted-foreground">
          {tripCount === 0
            ? "You haven't planned any trips yet."
            : `${tripCount} ${tripCount === 1 ? "trip" : "trips"} planned`}
        </p>
      </div>
      <Button asChild>
        <Link href="/create-trip">
          <Plus className="mr-2 h-4 w-4" />
          New Trip
        </Link>
      </Button>
    </div>
  );
}
