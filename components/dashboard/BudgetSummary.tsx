import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardData } from "@/actions/dashboard";

interface BudgetSummaryProps {
  data: DashboardData;
}

export function BudgetSummary({ data }: BudgetSummaryProps) {
  const budgetUsedPercent =
    data.totalBudget > 0
      ? Math.min(100, Math.round((data.totalSpent / data.totalBudget) * 100))
      : 0;

  const packingPercent =
    data.totalItems > 0
      ? Math.round((data.packedItems / data.totalItems) * 100)
      : 0;

  const cards = [
    {
      title: "Total Budget",
      value:
        data.totalBudget > 0
          ? `₹${data.totalBudget.toLocaleString("en-IN")}`
          : "—",
      sub: "Across all trips",
      icon: "💰",
      accent: "from-yellow-400 to-amber-500",
    },
    {
      title: "Total Spent",
      value:
        data.totalSpent > 0
          ? `₹${data.totalSpent.toLocaleString("en-IN")}`
          : "₹0",
      sub:
        data.totalBudget > 0
          ? `${budgetUsedPercent}% of budget used`
          : "No budget set",
      icon: "💸",
      accent: "from-emerald-400 to-teal-500",
    },
    {
      title: "Trips Created",
      value: String(data.totalTrips),
      sub: `${data.totalStops} stops · ${data.totalActivities} activities`,
      icon: "✈️",
      accent: "from-blue-400 to-indigo-500",
    },
    {
      title: "Packing Progress",
      value:
        data.totalItems > 0
          ? `${data.packedItems}/${data.totalItems}`
          : "—",
      sub:
        data.totalItems > 0 ? `${packingPercent}% packed` : "No items added",
      icon: "🎒",
      accent: "from-purple-400 to-violet-500",
    },
  ];

  return (
    <section>
      <div className="mb-4">
        <h2 className="text-2xl font-bold tracking-tight">Travel Stats</h2>
        <p className="text-sm text-muted-foreground">
          Live overview of your travel plans and spending.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card
            key={card.title}
            className="group overflow-hidden rounded-3xl border bg-background shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent} text-xl shadow-sm`}
              >
                {card.icon}
              </div>
            </CardHeader>

            <CardContent>
              <p className="text-3xl font-extrabold">{card.value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{card.sub}</p>

              {/* Mini progress bar for budget or packing */}
              {card.title === "Total Spent" && data.totalBudget > 0 && (
                <div className="mt-4 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                    style={{ width: `${budgetUsedPercent}%` }}
                  />
                </div>
              )}
              {card.title === "Packing Progress" && data.totalItems > 0 && (
                <div className="mt-4 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-violet-500 transition-all"
                    style={{ width: `${packingPercent}%` }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
