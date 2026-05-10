

const pageData = {
  "create-trip": {
    title: "Create Trip",
    description: "Start a new travel plan by adding trip name, dates, description and cover photo.",
  },
  "trips": {
    title: "My Trips",
    description: "View, edit and manage your saved and upcoming travel plans.",
  },
  "itinerary-builder": {
    title: "Itinerary Builder",
    description: "Add cities, activities, travel dates and build your day-wise trip plan.",
  },
  "itinerary-view": {
    title: "Itinerary View",
    description: "Review your complete travel schedule in a clean timeline format.",
  },
  "cities": {
    title: "City Search",
    description: "Explore Indian destinations and add cities to your travel plan.",
  },
  "activities": {
    title: "Activity Search",
    description: "Find sightseeing, adventure, food and cultural activities for each stop.",
  },
  "budget": {
    title: "Trip Budget",
    description: "Track transport, stay, meals and activity cost breakdowns.",
  },
  "checklist": {
    title: "Packing Checklist",
    description: "Create and manage your travel packing checklist.",
  },
  "notes": {
    title: "Trip Notes",
    description: "Save important reminders, hotel details and day-wise notes.",
  },
  "profile": {
    title: "Profile Settings",
    description: "Manage your profile information, preferences and saved destinations.",
  },
} as const;

export type PageKey = keyof typeof pageData;

export function PlaceholderPage({ page }: { page: PageKey }) {
  const data = pageData[page];

  return (
    <main className="min-h-screen premium-page-bg px-5 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-3xl border premium-glass p-8 shadow-sm">
          <p className="text-sm font-medium text-amber-600">Traveloop</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            {data.title}
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {data.description}
          </p>

          <div className="mt-8 rounded-2xl border border-dashed bg-muted/40 p-8 text-center">
            <h2 className="text-xl font-semibold">Coming Next</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This page structure is ready. We will build this feature step by step.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
