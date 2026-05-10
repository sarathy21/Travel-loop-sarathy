import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import type { ErrorResponse } from "@/types/api";

export async function requireDbUser() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress ?? undefined;
  const name = clerkUser?.fullName ?? undefined;
  const imageUrl = clerkUser?.imageUrl ?? undefined;

  return prisma.user.upsert({
    where: { clerkId: userId },
    update: { email, name, imageUrl },
    create: { clerkId: userId, email, name, imageUrl },
  });
}

/**
 * Get the current user's Clerk ID from async auth context
 * @returns {Promise<string>} The Clerk user ID
 * @throws {NextResponse} If user is not authenticated
 */
export async function getCurrentUserId(): Promise<string> {
  const { userId } = await auth();

  if (!userId) {
    throw new NextResponse(
      JSON.stringify({
        error: "UNAUTHORIZED",
        message: "User must be logged in",
      } as ErrorResponse),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  return userId;
}

/**
 * Validate that a request body contains required fields
 * @param {T} body - The request body to validate
 * @param {string[]} requiredFields - Array of required field names
 * @returns {boolean} True if valid, throws error if not
 */
export function validateRequestBody<T extends Record<string, unknown>>(
  body: T,
  requiredFields: string[]
): boolean {
  const missingFields = requiredFields.filter(
    (field) => !(field in body) || body[field] === undefined || body[field] === null
  );

  if (missingFields.length > 0) {
    throw new NextResponse(
      JSON.stringify({
        error: "VALIDATION_ERROR",
        message: "Missing required fields",
        details: {
          missing: missingFields.join(", "),
        },
      } as ErrorResponse & { details: Record<string, string> }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  return true;
}

/**
 * Parse and validate JSON request body
 * @param {NextRequest} request - The request object
 * @returns {Promise<Record<string, unknown>>} Parsed JSON body
 */
export async function parseRequestBody(
  request: NextRequest
): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    if (typeof body !== "object" || body === null) {
      throw new NextResponse(
        JSON.stringify({
          error: "VALIDATION_ERROR",
          message: "Request body must be valid JSON object",
        } as ErrorResponse),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof NextResponse) {
      throw error;
    }
    throw new NextResponse(
      JSON.stringify({
        error: "INVALID_JSON",
        message: "Failed to parse request body as JSON",
      } as ErrorResponse),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

/**
 * Create a success JSON response
 * @template T - The type of data being returned
 * @param {T} data - The response data
 * @param {number} status - HTTP status code (default: 200)
 * @param {string} message - Optional success message
 * @returns {NextResponse} JSON response
 */
export function successResponse<T>(
  data: T,
  status: number = 200,
  message?: string
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(message && { message }),
    },
    { status }
  );
}

/**
 * Create an error JSON response
 * @param {string} error - Error code/type
 * @param {string} message - Error message
 * @param {number} status - HTTP status code (default: 500)
 * @param {Record<string, string>} details - Optional error details
 * @returns {NextResponse} JSON error response
 */
export function errorResponse(
  error: string,
  message: string,
  status: number = 500,
  details?: Record<string, string>
): NextResponse {
  return NextResponse.json(
    {
      error,
      message,
      ...(details && { details }),
    } as ErrorResponse,
    { status }
  );
}
