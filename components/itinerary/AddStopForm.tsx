"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Globe, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";

import { createStop } from "@/actions/stops";
import {
  createStopSchema,
  type CreateStopFormValues,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AddStopFormProps {
  tripId: string;
}

export function AddStopForm({ tripId }: AddStopFormProps) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateStopFormValues>({
    resolver: zodResolver(createStopSchema),
    defaultValues: {
      tripId,
      cityName: "",
      country: "",
      arrivalDate: "",
      departureDate: "",
    },
  });

  async function onSubmit(data: CreateStopFormValues) {
    const result = await createStop({
      tripId: data.tripId,
      cityName: data.cityName,
      country: data.country,
      arrivalDate: data.arrivalDate,
      departureDate: data.departureDate,
      stopOrder: data.stopOrder?.toString(),
    });

    if (result.success) {
      toast.success("Stop added!", {
        description: `${data.cityName}, ${data.country} added to your itinerary.`,
      });
      reset();
      router.refresh();
    } else {
      toast.error("Failed to add stop", { description: result.error });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-lg border border-dashed bg-card p-4 space-y-4"
    >
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <MapPin className="h-4 w-4 text-primary" />
        Add a new stop
      </h3>

      <input type="hidden" {...register("tripId")} />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cityName" className="text-xs">
            City <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <MapPin className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="cityName"
              placeholder="Mumbai"
              className="pl-8 h-9 text-sm"
              {...register("cityName")}
              aria-invalid={!!errors.cityName}
            />
          </div>
          {errors.cityName && (
            <p className="text-xs text-destructive">{errors.cityName.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="country" className="text-xs">
            Country <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Globe className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="country"
              placeholder="India"
              className="pl-8 h-9 text-sm"
              {...register("country")}
              aria-invalid={!!errors.country}
            />
          </div>
          {errors.country && (
            <p className="text-xs text-destructive">{errors.country.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="arrivalDate" className="text-xs">
            Arrival <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <CalendarDays className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="arrivalDate"
              type="date"
              className="pl-8 h-9 text-sm"
              {...register("arrivalDate")}
              aria-invalid={!!errors.arrivalDate}
            />
          </div>
          {errors.arrivalDate && (
            <p className="text-xs text-destructive">
              {errors.arrivalDate.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="departureDate" className="text-xs">
            Departure <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <CalendarDays className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="departureDate"
              type="date"
              className="pl-8 h-9 text-sm"
              {...register("departureDate")}
              aria-invalid={!!errors.departureDate}
            />
          </div>
          {errors.departureDate && (
            <p className="text-xs text-destructive">
              {errors.departureDate.message}
            </p>
          )}
        </div>
      </div>

      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            Adding…
          </>
        ) : (
          "Add Stop"
        )}
      </Button>
    </form>
  );
}
