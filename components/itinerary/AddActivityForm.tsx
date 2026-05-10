"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IndianRupee, Loader2, Tag, Type } from "lucide-react";
import { toast } from "sonner";

import { createActivity } from "@/actions/activities";
import {
  createActivitySchema,
  type CreateActivityFormValues,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CATEGORIES = [
  "Sightseeing",
  "Food & Dining",
  "Adventure",
  "Shopping",
  "Transport",
  "Accommodation",
  "Culture",
  "Nightlife",
  "Wellness",
  "Other",
];

interface AddActivityFormProps {
  stopId: string;
}

export function AddActivityForm({ stopId }: AddActivityFormProps) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateActivityFormValues>({
    resolver: zodResolver(createActivitySchema),
    defaultValues: {
      stopId,
      activityName: "",
      category: "",
      estimatedCost: "",
    },
  });

  async function onSubmit(data: CreateActivityFormValues) {
    const result = await createActivity({
      stopId: data.stopId,
      activityName: data.activityName,
      category: data.category,
      estimatedCost: data.estimatedCost || undefined,
    });

    if (result.success) {
      toast.success("Activity added!");
      reset();
      router.refresh();
    } else {
      toast.error("Failed to add activity", { description: result.error });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-md border bg-muted/30 p-3 space-y-3"
    >
      <input type="hidden" {...register("stopId")} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor={`actName-${stopId}`} className="text-xs">
            Activity <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Type className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id={`actName-${stopId}`}
              placeholder="Visit Gateway of India"
              className="pl-8 h-8 text-xs"
              {...register("activityName")}
              aria-invalid={!!errors.activityName}
            />
          </div>
          {errors.activityName && (
            <p className="text-xs text-destructive">
              {errors.activityName.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor={`actCat-${stopId}`} className="text-xs">
            Category <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Tag className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <select
              id={`actCat-${stopId}`}
              className="flex h-8 w-full rounded-md border border-input bg-background pl-8 pr-3 py-1 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("category")}
              aria-invalid={!!errors.category}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          {errors.category && (
            <p className="text-xs text-destructive">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor={`actCost-${stopId}`} className="text-xs">
            Est. Cost (₹)
          </Label>
          <div className="relative">
            <IndianRupee className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id={`actCost-${stopId}`}
              type="number"
              step="0.01"
              min="0"
              placeholder="500"
              className="pl-8 h-8 text-xs"
              {...register("estimatedCost")}
              aria-invalid={!!errors.estimatedCost}
            />
          </div>
          {errors.estimatedCost && (
            <p className="text-xs text-destructive">
              {errors.estimatedCost.message}
            </p>
          )}
        </div>
      </div>

      <Button type="submit" size="sm" variant="secondary" disabled={isSubmitting} className="h-7 text-xs">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
            Adding…
          </>
        ) : (
          "Add Activity"
        )}
      </Button>
    </form>
  );
}
