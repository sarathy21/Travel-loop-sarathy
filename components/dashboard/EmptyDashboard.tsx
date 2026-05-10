import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  { icon: "✈️", title: "Create a Trip", desc: "Set your destination, dates and budget.", image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=80" },
  { icon: "📍", title: "Add Stops & Activities", desc: "Plan cities, sightseeing and timelines.", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&q=80" },
  { icon: "💰", title: "Track & Share", desc: "Log expenses and share your itinerary.", image: "https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?w=600&q=80" },
];

export function EmptyDashboard() {
  return (
    <section className="space-y-8">
      {/* Hero empty state with background image */}
      <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
        <div className="relative aspect-[21/9] w-full">
          <Image src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600&q=80" alt="Travel" fill sizes="100vw" className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
          <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl">Start Your First Trip!</h2>
          <p className="mt-4 max-w-lg text-white/80 md:text-lg">
            Traveloop helps you plan trips, explore destinations, organize activities, and track your travel budget — all in one place.
          </p>
          <Button asChild size="lg" className="mt-8 rounded-2xl premium-button px-10 text-base">
            <Link href="/create-trip">Create Your First Trip</Link>
          </Button>
        </div>
      </div>

      {/* 3 step cards with images */}
      <div className="grid gap-5 sm:grid-cols-3">
        {steps.map((step, i) => (
          <div key={step.title} className="group relative overflow-hidden rounded-[2rem] shadow-md transition hover:-translate-y-1 hover:shadow-xl">
            <div className="relative aspect-[4/3] w-full">
              <Image src={step.image} alt={step.title} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm font-bold backdrop-blur-sm">{i + 1}</div>
              <h3 className="text-lg font-extrabold">{step.title}</h3>
              <p className="mt-1 text-sm text-white/75">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
