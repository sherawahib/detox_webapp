import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";
import {
  assertNoSessionConflict,
  conflictResponseBody,
  SessionSlotConflictError,
} from "@/lib/session-conflicts";

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sessions = await prisma.session.findMany({
    where: { patientId: patient.id },
    orderBy: { scheduledAt: "desc" },
    include: { invoice: { select: { id: true, status: true, amount: true } } },
  });

  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    scheduledAt?: string;
    durationMins?: number;
    notes?: string;
  };

  if (!body.scheduledAt) {
    return NextResponse.json(
      { error: "scheduledAt is required" },
      { status: 400 },
    );
  }

  const scheduled = new Date(body.scheduledAt);
  if (Number.isNaN(scheduled.getTime()) || scheduled <= new Date()) {
    return NextResponse.json(
      { error: "Please choose a future date and time" },
      { status: 400 },
    );
  }

  const durationMins = body.durationMins ?? 60;

  let session;
  try {
    session = await prisma.$transaction(async (tx) => {
      await assertNoSessionConflict(scheduled, durationMins, { db: tx });
      return tx.session.create({
        data: {
          patientId: patient.id,
          scheduledAt: scheduled,
          durationMins,
          notes: body.notes?.trim() || "Booked via Health Challenge Test mobile app",
          status: "scheduled",
        },
      });
    });
  } catch (error) {
    if (error instanceof SessionSlotConflictError) {
      return NextResponse.json(
        conflictResponseBody(error.conflict, "patient"),
        { status: 409 },
      );
    }
    throw error;
  }

  const tokens = await prisma.pushToken.findMany({
    where: { patientId: patient.id },
    select: { token: true },
  });
  if (tokens.length > 0) {
    const { sendExpoPush } = await import("@/lib/push-notifications");
    const { formatSessionWhenEastern } = await import("@/lib/timezone");
    await sendExpoPush(
      tokens.map((t) => t.token),
      {
        title: "Session booked ✓",
        body: `Detox therapy scheduled for ${formatSessionWhenEastern(scheduled)}`,
        data: { type: "session_booked", sessionId: session.id },
      },
    );
  }

  return NextResponse.json({ ok: true, session });
}
