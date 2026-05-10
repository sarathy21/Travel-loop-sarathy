import type { Metadata } from "next";

import { CreateTripForm } from "@/components/trips/CreateTripForm";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Create Trip — Traveloop",
  description: "Plan a new trip with dates, budget, and details.",
};

export default function CreateTripPage() {
  return (
    <main className="min-h-screen premium-page-bg">
      <div className="mx-auto max-w-4xl space-y-8 px-5 py-12">
        <section className="overflow-hidden rounded-[2rem] premium-hero p-8 text-white shadow-2xl">
          <Badge className="rounded-full bg-white/15 px-4 py-2 text-white hover:bg-white/20 border-0">New Adventure</Badge>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-5xl">Plan Your Next Trip</h1>
          <p className="mt-4 max-w-2xl text-yellow-100">
            Give your journey a name, set a budget, and pick your dates. You can add the exciting details like stops, activities, and packing lists later!
          </p>
        </section>

        <CreateTripForm />
      </div>
    </main>
  );
}
