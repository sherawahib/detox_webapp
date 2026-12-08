import { NextResponse } from "next/server";
import { requireDoctor } from "@/lib/portal-auth";
import { prisma } from "@/lib/db";
import { resetSessionAutomationOnReschedule } from "@/lib/portal-service";
import {
  assertNoSessionConflict,
  conflictResponseBody,
  SessionSlotConflictError,
} from "@/lib/session-conflicts";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    status?: string;
    scheduledAt?: string;
    notes?: string;
    durationMins?: number;
  };

  const existing = await prisma.session.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const durationMins =
    body.durationMins != null
      ? Math.min(Math.max(body.durationMins, 15), 480)
      : existing.durationMins;

  const nextScheduledAt = body.scheduledAt
    ? new Date(body.scheduledAt)
    : existing.scheduledAt;

  const timeOrDurationChanged =
    body.scheduledAt != null ||
    (body.durationMins != null && body.durationMins !== existing.durationMins);

  if (body.scheduledAt) {
    await resetSessionAutomationOnReschedule(id);
  }

  let session;
  try {
    session = await prisma.$transaction(async (tx) => {
      if (timeOrDurationChanged && existing.status !== "cancelled") {
        await assertNoSessionConflict(nextScheduledAt, durationMins, {
          excludeSessionId: id,
          db: tx,
        });
      }

      return tx.session.update({
        where: { id },
        data: {
          ...(body.status ? { status: body.status } : {}),
          ...(body.scheduledAt ? { scheduledAt: nextScheduledAt } : {}),
          ...(body.notes !== undefined ? { notes: body.notes } : {}),
          ...(body.durationMins != null ? { durationMins } : {}),
        },
      });
    });
  } catch (error) {
    if (error instanceof SessionSlotConflictError) {
      return NextResponse.json(
        conflictResponseBody(error.conflict, "doctor"),
        { status: 409 },
      );
    }
    throw error;
  }

  return NextResponse.json({ session });
}
