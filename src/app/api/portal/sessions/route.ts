import { NextResponse } from "next/server";
import { requireDoctor } from "@/lib/portal-auth";
import { prisma } from "@/lib/db";
import {
  assertNoSessionConflict,
  conflictResponseBody,
  SessionSlotConflictError,
} from "@/lib/session-conflicts";

export async function GET() {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sessions = await prisma.session.findMany({
    orderBy: { scheduledAt: "asc" },
    include: {
      patient: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
    },
  });

  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    patientId?: string;
    scheduledAt?: string;
    durationMins?: number;
    notes?: string;
  };

  const patientId = body.patientId;
  const scheduledAtRaw = body.scheduledAt;

  if (!patientId || !scheduledAtRaw) {
    return NextResponse.json(
      { error: "patientId and scheduledAt are required" },
      { status: 400 },
    );
  }

  const scheduledAt = new Date(scheduledAtRaw);
  const durationMins = body.durationMins ?? 60;

  if (Number.isNaN(scheduledAt.getTime())) {
    return NextResponse.json({ error: "Invalid scheduledAt" }, { status: 400 });
  }

  let session;
  try {
    session = await prisma.$transaction(async (tx) => {
      await assertNoSessionConflict(scheduledAt, durationMins, { db: tx });
      return tx.session.create({
        data: {
          patientId,
          scheduledAt,
          durationMins,
          notes: body.notes ?? null,
        },
        include: {
          patient: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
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
