/**
 * API Request/Response Types
 * Aligned to the actual Prisma schema.
 */

// ─── Trips ───────────────────────────────────────────────────

export interface CreateTripRequest {
  title: string;
  description?: string;
  budget?: string; // Decimal as string
  startDate: string; // ISO datetime string
  endDate: string; // ISO datetime string
}

export interface TripResponse {
  id: string;
  title: string;
  description: string | null;
  budget: string | null; // Decimal as string
  startDate: string; // ISO datetime
  endDate: string; // ISO datetime
  clerkUserId: string;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
  stops?: TripStopResponse[];
  _count?: {
    stops: number;
    expenses: number;
  };
}

export interface TripsListResponse {
  trips: TripResponse[];
  total: number;
}

// ─── Trip Stops ──────────────────────────────────────────────

export interface CreateTripStopRequest {
  cityName: string;
  country: string;
  arrivalDate: string; // ISO datetime string
  departureDate: string; // ISO datetime string
  stopOrder: number;
}

export interface TripStopResponse {
  id: string;
  tripId: string;
  cityName: string;
  country: string;
  arrivalDate: string; // ISO datetime
  departureDate: string; // ISO datetime
  stopOrder: number;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
  activities?: ActivityResponse[];
}

// ─── Activities ──────────────────────────────────────────────

export interface CreateActivityRequest {
  activityName: string;
  category: string;
  estimatedCost?: string; // As decimal string
}

export interface ActivityResponse {
  id: string;
  stopId: string;
  activityName: string;
  category: string;
  estimatedCost: string | null; // Decimal as string
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

// ─── Shared ──────────────────────────────────────────────────

export interface ErrorResponse {
  error: string;
  message: string;
  details?: Record<string, string | string[]>;
}

export interface SuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;
