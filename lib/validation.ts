import { z } from "zod";

/**
 * Zod schema for creating a new trip.
 * Field names match the Prisma Trip model exactly.
 */
export const createTripSchema = z
  .object({
    title: z
      .string()
      .min(2, "Title must be at least 2 characters")
      .max(120, "Title must be at most 120 characters"),
    description: z
      .string()
      .max(2000, "Description must be at most 2000 characters")
      .optional()
      .or(z.literal("")),
    budget: z
      .string()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v === "" || v === undefined ? undefined : v))
      .refine(
        (v) => {
          if (v === undefined) return true;
          const n = Number(v);
          return !isNaN(n) && n >= 0;
        },
        { message: "Budget must be a positive number" }
      ),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.endDate) >= new Date(data.startDate);
    },
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    }
  );

/** Zod schema for updating an existing trip (all fields optional). */
export const updateTripSchema = z
  .object({
    title: z
      .string()
      .min(2, "Title must be at least 2 characters")
      .max(120, "Title must be at most 120 characters")
      .optional(),
    description: z
      .string()
      .max(2000, "Description must be at most 2000 characters")
      .optional()
      .nullable(),
    budget: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v === "" ? null : v))
      .refine(
        (v) => {
          if (v === undefined || v === null) return true;
          const n = Number(v);
          return !isNaN(n) && n >= 0;
        },
        { message: "Budget must be a positive number" }
      ),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.endDate) >= new Date(data.startDate);
    },
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    }
  );

export type CreateTripFormValues = z.input<typeof createTripSchema>;
export type UpdateTripFormValues = z.input<typeof updateTripSchema>;

// ─── Stops ───────────────────────────────────────────────────

export const createStopSchema = z
  .object({
    tripId: z.string().min(1, "Trip ID is required"),
    cityName: z
      .string()
      .min(1, "City name is required")
      .max(100, "City name must be at most 100 characters"),
    country: z
      .string()
      .min(1, "Country is required")
      .max(100, "Country must be at most 100 characters"),
    arrivalDate: z.string().min(1, "Arrival date is required"),
    departureDate: z.string().min(1, "Departure date is required"),
    stopOrder: z.coerce.number().int().min(0).optional(),
  })
  .refine(
    (data) => {
      if (!data.arrivalDate || !data.departureDate) return true;
      return new Date(data.departureDate) >= new Date(data.arrivalDate);
    },
    {
      message: "Departure date must be on or after arrival date",
      path: ["departureDate"],
    }
  );

export const updateStopSchema = z
  .object({
    cityName: z
      .string()
      .min(1, "City name is required")
      .max(100)
      .optional(),
    country: z.string().min(1).max(100).optional(),
    arrivalDate: z.string().optional(),
    departureDate: z.string().optional(),
    stopOrder: z.coerce.number().int().min(0).optional(),
  })
  .refine(
    (data) => {
      if (!data.arrivalDate || !data.departureDate) return true;
      return new Date(data.departureDate) >= new Date(data.arrivalDate);
    },
    {
      message: "Departure date must be on or after arrival date",
      path: ["departureDate"],
    }
  );

export type CreateStopFormValues = z.input<typeof createStopSchema>;
export type UpdateStopFormValues = z.input<typeof updateStopSchema>;

// ─── Activities ──────────────────────────────────────────────

export const createActivitySchema = z.object({
  stopId: z.string().min(1, "Stop ID is required"),
  activityName: z
    .string()
    .min(1, "Activity name is required")
    .max(200, "Activity name must be at most 200 characters"),
  category: z
    .string()
    .min(1, "Category is required")
    .max(50, "Category must be at most 50 characters"),
  estimatedCost: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v === "" || v === undefined ? undefined : v))
    .refine(
      (v) => {
        if (v === undefined) return true;
        const n = Number(v);
        return !isNaN(n) && n >= 0;
      },
      { message: "Cost must be a positive number" }
    ),
});

export const updateActivitySchema = z.object({
  activityName: z.string().min(1).max(200).optional(),
  category: z.string().min(1).max(50).optional(),
  estimatedCost: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v))
    .refine(
      (v) => {
        if (v === undefined || v === null) return true;
        const n = Number(v);
        return !isNaN(n) && n >= 0;
      },
      { message: "Cost must be a positive number" }
    ),
});

export type CreateActivityFormValues = z.input<typeof createActivitySchema>;
export type UpdateActivityFormValues = z.input<typeof updateActivitySchema>;
