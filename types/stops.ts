/**
 * Stop & Activity types aligned to the actual Prisma schema.
 */

export interface StopCreateInput {
  tripId: string;
  cityName: string;
  country: string;
  arrivalDate: string; // ISO-8601
  departureDate: string; // ISO-8601
  stopOrder?: number;
}

export interface StopUpdateInput {
  cityName?: string;
  country?: string;
  arrivalDate?: string;
  departureDate?: string;
  stopOrder?: number;
}

export interface StopSummary {
  id: string;
  tripId: string;
  cityName: string;
  country: string;
  arrivalDate: string;
  departureDate: string;
  stopOrder: number;
  createdAt: string;
  activities: ActivitySummary[];
}

export interface ActivityCreateInput {
  stopId: string;
  activityName: string;
  category: string;
  estimatedCost?: string; // Decimal as string
}

export interface ActivityUpdateInput {
  activityName?: string;
  category?: string;
  estimatedCost?: string | null;
}

export interface ActivitySummary {
  id: string;
  stopId: string;
  activityName: string;
  category: string;
  estimatedCost: string | null;
  createdAt: string;
}
