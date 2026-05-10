"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, IndianRupee, Loader2, MapPin, AlignLeft, Send } from "lucide-react";
import { toast } from "sonner";

import { createTrip } from "@/actions/trips";
import { createTripSchema, type CreateTripFormValues } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CreateTripForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTripFormValues>({
    resolver: zodResolver(createTripSchema),
    defaultValues: {
      title: "",
      description: "",
      budget: "",
      startDate: "",
      endDate: "",
    },
  });

  async function onSubmit(data: CreateTripFormValues) {
    try {
      const result = await createTrip({
        title: data.title,
        description: data.description || undefined,
        budget: data.budget || undefined,
        startDate: data.startDate,
        endDate: data.endDate,
      });

      if (result.success) {
        toast.success("Trip created successfully!", {
          description: `"${data.title}" is ready for planning.`,
        });
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.error("Failed to create trip", {
          description: result.error,
        });
      }
    } catch (e) {
      toast.error("Network Error", {
        description: "Could not reach the database. Wait a moment and try again.",
      });
    }
  }

  return (
    <Card className="rounded-[2rem] premium-card border-amber-200/50">
      <CardContent className="p-8 md:p-10">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          <div className="grid gap-8 md:grid-cols-2">
            {/* Title */}
            <div className="space-y-3">
              <Label htmlFor="title" className="text-base font-bold text-neutral-800 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500"/> Trip Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g. Summer in Lisbon"
                {...register("title")}
                aria-invalid={!!errors.title}
                className="h-14 rounded-2xl bg-white/60 border-amber-200/60 focus-visible:ring-amber-500 text-base"
              />
              {errors.title && (
                <p className="text-sm font-medium text-red-500">{errors.title.message}</p>
              )}
            </div>

            {/* Budget */}
            <div className="space-y-3">
              <Label htmlFor="budget" className="text-base font-bold text-neutral-800 flex items-center gap-2">
                <IndianRupee className="h-4 w-4 text-amber-500"/> Total Budget
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-muted-foreground font-medium">₹</span>
                </div>
                <Input
                  id="budget"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="25000"
                  className="h-14 pl-8 rounded-2xl bg-white/60 border-amber-200/60 focus-visible:ring-amber-500 text-base"
                  {...register("budget")}
                  aria-invalid={!!errors.budget}
                />
              </div>
              {errors.budget && (
                <p className="text-sm font-medium text-red-500">
                  {errors.budget.message}
                </p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid gap-8 md:grid-cols-2 bg-amber-50/50 p-6 rounded-3xl border border-amber-100">
            <div className="space-y-3">
              <Label htmlFor="startDate" className="text-base font-bold text-neutral-800 flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-amber-500"/> Start Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="startDate"
                type="date"
                className="h-14 rounded-2xl bg-white border-amber-200 focus-visible:ring-amber-500"
                {...register("startDate")}
                aria-invalid={!!errors.startDate}
              />
              {errors.startDate && (
                <p className="text-sm font-medium text-red-500">
                  {errors.startDate.message}
                </p>
              )}
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="endDate" className="text-base font-bold text-neutral-800 flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-amber-500"/> End Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="endDate"
                type="date"
                className="h-14 rounded-2xl bg-white border-amber-200 focus-visible:ring-amber-500"
                {...register("endDate")}
                aria-invalid={!!errors.endDate}
              />
              {errors.endDate && (
                <p className="text-sm font-medium text-red-500">
                  {errors.endDate.message}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <Label htmlFor="description" className="text-base font-bold text-neutral-800 flex items-center gap-2">
              <AlignLeft className="h-4 w-4 text-amber-500"/> Trip Description
            </Label>
            <Textarea
              id="description"
              placeholder="What is the purpose of this trip? Any special plans?"
              rows={4}
              {...register("description")}
              aria-invalid={!!errors.description}
              className="rounded-2xl bg-white/60 border-amber-200/60 focus-visible:ring-amber-500 resize-none text-base p-4"
            />
            {errors.description && (
              <p className="text-sm font-medium text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-6 border-t border-amber-100">
            <Button 
              type="submit" 
              disabled={isSubmitting} 
              className="w-full sm:w-auto h-14 px-10 rounded-2xl premium-button text-base gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Create Trip
                </>
              )}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="w-full sm:w-auto h-14 px-8 rounded-2xl border-neutral-200 hover:bg-neutral-100 text-base font-bold"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
