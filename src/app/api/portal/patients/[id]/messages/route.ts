import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import {
  serializeDoctorMessage,
  validateMessageBody,
} from "@/lib/doctor-messages";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: patientId } = await context.params;

  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    select: { id: true },
  });
  if (!patient) {
    return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  }

  const messages = await prisma.doctorMessage.findMany({
    where: { patientId },
    orderBy: { createdAt: "asc" },
  });

  const unreadFromPatient = messages.filter(
    (m) => m.senderRole === "patient" && !m.readByDoctorAt,
  );
  if (unreadFromPatient.length > 0) {
    await prisma.doctorMessage.updateMany({
      where: { id: { in: unreadFromPatient.map((m) => m.id) } },
      data: { readByDoctorAt: new Date() },
    });
  }

  return NextResponse.json({
    messages: messages.map(serializeDoctorMessage),
    unreadFromPatient: unreadFromPatient.length,
  });
}

export async function POST(request: Request, context: RouteContext) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: patientId } = await context.params;

  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    select: { id: true },
  });
  if (!patient) {
    return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  }

  const body = (await request.json()) as { body?: unknown };
  const validationError = validateMessageBody(body.body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const text = (body.body as string).trim();

  const message = await prisma.doctorMessage.create({
    data: {
      patientId,
      senderRole: "doctor",
      body: text,
      readByDoctorAt: new Date(),
    },
  });

  return NextResponse.json({
    message: serializeDoctorMessage(message),
  });
}
