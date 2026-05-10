import type { StopSummary } from "@/types/stops";
import { StopCard } from "@/components/itinerary/StopCard";

interface ItineraryTimelineProps {
  stops: StopSummary[];
}

export function ItineraryTimeline({ stops }: ItineraryTimelineProps) {
  if (stops.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      {stops.map((stop, i) => (
        <StopCard
          key={stop.id}
          stop={stop}
          index={i}
          isLast={i === stops.length - 1}
        />
      ))}
    </div>
  );
}
