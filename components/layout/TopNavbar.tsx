"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserButton, Show } from "@clerk/nextjs";

const navItems = [
  { label: "Home", href: "/dashboard" },
  { label: "Trips", href: "/trips" },
  { label: "Cities", href: "/cities" },
  { label: "Budget", href: "/budget" },
  { label: "Checklist", href: "/checklist" },
  { label: "Notes", href: "/notes" },
];

export function TopNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b premium-glass shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 text-lg font-bold text-black shadow-lg">
            T
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Traveloop
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Personalized travel planner
            </p>
          </div>
        </Link>

        <nav className="hidden rounded-2xl border bg-muted/40 px-3 py-2 md:flex md:items-center md:gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-background hover:text-foreground hover:shadow-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Badge variant="secondary" className="rounded-full px-4 py-2">
            India Trips
          </Badge>

          <Show when="signed-out">
            <Button variant="outline" className="rounded-xl" asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>

          <Button asChild className="rounded-xl bg-gradient-to-r from-emerald-700 to-teal-600 shadow-md">
            <Link href="/create-trip">Plan Trip</Link>
          </Button>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <Show when="signed-in">
            <UserButton />
          </Show>
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => setOpen(!open)}
          >
            Menu
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t bg-background px-5 py-4 md:hidden">
          <nav className="grid gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}

            <Button asChild className="mt-2 rounded-xl">
              <Link href="/create-trip" onClick={() => setOpen(false)}>
                Plan New Trip
              </Link>
            </Button>
            <Show when="signed-out">
              <Button asChild variant="outline" className="mt-2 rounded-xl">
                <Link href="/sign-in" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
              </Button>
            </Show>
          </nav>
        </div>
      )}
    </header>
  );
}
