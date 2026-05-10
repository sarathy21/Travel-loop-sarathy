/**
 * Trip types aligned to the actual Prisma schema.
 *
 * Schema reference (Trip model):
 *   id, title, description?, budget?, startDate, endDate, clerkUserId,
 *   createdAt, updatedAt
 */

/** Payload accepted by the create-trip form / server action */
export interface TripCreateInput {
  title: string;
  description?: string;
  budget?: string; // Decimal transmitted as string
  startDate: string; // ISO-8601
  endDate: string; // ISO-8601
}

/** Payload accepted by the update-trip form / server action */
export interface TripUpdateInput {
  title?: string;
  description?: string | null;
  budget?: string | null;
  startDate?: string;
  endDate?: string;
}

/** Lightweight trip object returned in list views */
export interface TripSummary {
  id: string;
  title: string;
  description: string | null;
  budget: string | null; // Decimal serialised as string
  startDate: string; // ISO-8601
  endDate: string; // ISO-8601
  createdAt: string; // ISO-8601
}

/** Full trip record including timestamps */
export interface TripDetail extends TripSummary {
  clerkUserId: string;
  updatedAt: string;
  _count?: {
    stops: number;
    expenses: number;
  };
}
