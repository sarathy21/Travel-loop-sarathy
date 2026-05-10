import Link from "next/link";
import { Map, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyTrips() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <Map className="h-7 w-7 text-primary" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">No trips yet</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Create your first trip and start planning your next adventure — add
        stops, track expenses, and keep everything in one place.
      </p>
      <Button asChild className="mt-6">
        <Link href="/create-trip">
          <Plus className="mr-2 h-4 w-4" />
          Create your first trip
        </Link>
      </Button>
    </div>
  );
}
