import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { formatSessionWhenEastern } from "@/lib/timezone";

type DbClient = Prisma.TransactionClient | typeof prisma;

const MAX_SESSION_MINS = 480;

export { MAX_SESSION_MINS };

export type ConflictingSession = {
  id: string;
  scheduledAt: Date;
  durationMins: number;
  patient: { firstName: string; lastName: string };
};

export class SessionSlotConflictError extends Error {
  readonly status = 409;
  readonly conflict: ConflictingSession;

  constructor(conflict: ConflictingSession) {
    super("session_slot_conflict");
    this.name = "SessionSlotConflictError";
    this.conflict = conflict;
  }
}

export function sessionsOverlap(
  startA: Date,
  durationMinsA: number,
  startB: Date,
  durationMinsB: number,
): boolean {
  const aStart = startA.getTime();
  const aEnd = aStart + durationMinsA * 60 * 1000;
  const bStart = startB.getTime();
  const bEnd = bStart + durationMinsB * 60 * 1000;
  return aStart < bEnd && bStart < aEnd;
}

export async function findConflictingSession(
  scheduledAt: Date,
  durationMins: number,
  options?: { excludeSessionId?: string; db?: DbClient },
): Promise<ConflictingSession | null> {
  const db = options?.db ?? prisma;
  const slotStart = scheduledAt.getTime();
  const slotEnd = slotStart + durationMins * 60 * 1000;
  const searchFrom = new Date(slotStart - MAX_SESSION_MINS * 60 * 1000);

  const candidates = await db.session.findMany({
    where: {
      status: { not: "cancelled" },
      scheduledAt: { gte: searchFrom, lt: new Date(slotEnd) },
      ...(options?.excludeSessionId
        ? { id: { not: options.excludeSessionId } }
        : {}),
    },
    select: {
      id: true,
      scheduledAt: true,
      durationMins: true,
      patient: { select: { firstName: true, lastName: true } },
    },
  });

  return (
    candidates.find((session) =>
      sessionsOverlap(
        scheduledAt,
        durationMins,
        session.scheduledAt,
        session.durationMins,
      ),
    ) ?? null
  );
}

export async function assertNoSessionConflict(
  scheduledAt: Date,
  durationMins: number,
  options?: { excludeSessionId?: string; db?: DbClient },
) {
  const conflict = await findConflictingSession(scheduledAt, durationMins, options);
  if (conflict) {
    throw new SessionSlotConflictError(conflict);
  }
}

export function conflictMessageForDoctor(conflict: ConflictingSession): string {
  const when = formatSessionWhenEastern(conflict.scheduledAt);
  const patient = `${conflict.patient.firstName} ${conflict.patient.lastName}`.trim();
  return `This time slot is already booked for ${patient} (${when}). Choose another time or cancel that session first.`;
}

export function conflictMessageForPatient(): string {
  return "This time slot is no longer available. Please choose another time.";
}

export function conflictResponseBody(
  conflict: ConflictingSession,
  audience: "doctor" | "patient",
) {
  return {
    error:
      audience === "doctor"
        ? conflictMessageForDoctor(conflict)
        : conflictMessageForPatient(),
    code: "session_slot_conflict",
    conflictingSessionId: conflict.id,
  };
}
