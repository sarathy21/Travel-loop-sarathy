"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    title: "Create Trips",
    desc: "Plan a new trip with trip name, dates, members and description.",
  },
  {
    title: "Explore Places",
    desc: "Discover beautiful Indian destinations with budget and best travel time.",
  },
  {
    title: "Build Itinerary",
    desc: "Add activities and organize your travel plan day by day.",
  },
  {
    title: "Track Budget",
    desc: "Manage expenses for transport, stay, food and activities.",
  },
  {
    title: "Packing Checklist",
    desc: "Prepare your travel items and track packing progress easily.",
  },
  {
    title: "Manage Trips",
    desc: "View, edit and delete your saved travel plans in My Trips.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden premium-page-bg text-neutral-950">
      <header className="border-b border-yellow-300/40 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 text-lg font-extrabold text-black shadow-lg">
              T
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Traveloop
              </h1>
              <p className="text-xs text-neutral-600">
                Smart Travel Planner
              </p>
            </div>
          </Link>

          <Button
            asChild
            className="rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 font-bold text-black shadow-md hover:from-amber-400 hover:to-yellow-400"
          >
            <Link href="/dashboard">Explore Traveloop</Link>
          </Button>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-5 py-16 text-center md:py-24">
        <div className="absolute left-1/2 top-20 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-yellow-300/30 blur-3xl" />

        <Badge className="rounded-full bg-black px-5 py-2 text-yellow-300 hover:bg-black border-0">
          Odoo X KAHE Hackathon &apos;26
        </Badge>

        <h2 className="mx-auto mt-8 max-w-5xl text-5xl font-extrabold leading-tight tracking-tight md:text-7xl">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-yellow-500 via-amber-600 to-neutral-900 bg-clip-text text-transparent">
            Traveloop
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-neutral-700 md:text-xl">
          Traveloop is a personalized travel planning web application that
          helps users create trips, explore destinations, plan activities,
          manage itineraries, track budgets and organize packing checklists in
          one elegant platform.
        </p>

        <div className="mt-9 flex justify-center">
          <Button
            asChild
            size="lg"
            className="rounded-2xl bg-gradient-to-r from-yellow-400 to-amber-500 px-10 font-bold text-black shadow-xl hover:from-amber-400 hover:to-yellow-400"
          >
            <Link href="/dashboard">Explore Traveloop</Link>
          </Button>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-yellow-300/40 bg-white/80 p-6 shadow-sm backdrop-blur">
            <p className="text-4xl font-extrabold">20+</p>
            <p className="mt-2 text-sm text-neutral-600">
              Indian Destinations
            </p>
          </div>

          <div className="rounded-3xl border border-yellow-300/40 bg-white/80 p-6 shadow-sm backdrop-blur">
            <p className="text-4xl font-extrabold">8</p>
            <p className="mt-2 text-sm text-neutral-600">Core Features</p>
          </div>

          <div className="rounded-3xl border border-yellow-300/40 bg-white/80 p-6 shadow-sm backdrop-blur">
            <p className="text-4xl font-extrabold">100%</p>
            <p className="mt-2 text-sm text-neutral-600">User Side App</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-amber-700">
            Application Features
          </p>
          <h2 className="mt-2 text-4xl font-extrabold">
            What Traveloop Offers
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-600">
            A complete user-side travel planning system for organizing trips
            from start to finish.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="group rounded-[2rem] border-yellow-200 bg-white/85 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-xl"
            >
              <CardContent className="p-6">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 text-lg font-extrabold text-black shadow-md transition group-hover:scale-105">
                  {index + 1}
                </div>

                <h3 className="text-xl font-extrabold">{feature.title}</h3>
                <p className="mt-2 leading-7 text-neutral-600">
                  {feature.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12">
        <div className="rounded-[2rem] border border-yellow-300/50 bg-neutral-950 p-8 text-center text-white shadow-2xl">
          <p className="text-sm uppercase tracking-wide text-yellow-300">
            Developed By
          </p>

          <h2 className="mt-3 text-3xl font-extrabold">
            Sarathy S & Keerthivasan R
          </h2>
        </div>
      </section>
    </main>
  );
}
