# Traveloop

Traveloop is a travel planning app built with Next.js App Router, Clerk authentication, and Prisma.

## Setup

1. Copy `.env.example` to `.env` and fill in the values.
2. Run `npm run prisma:generate` after updating the database connection.
3. Start the dev server with `npm run dev`.

## Prisma

- `npm run prisma:migrate` to create migrations.
- `npm run prisma:studio` to inspect data locally.

## Protected routes

- `/dashboard`
- `/create-trip`
- `/itinerary`
