import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";
import {
  serializeDoctorMessage,
  validateMessageBody,
} from "@/lib/doctor-messages";

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await prisma.doctorMessage.findMany({
    where: { patientId: patient.id },
    orderBy: { createdAt: "asc" },
  });

  const unreadFromDoctor = messages.filter(
    (m) => m.senderRole === "doctor" && !m.readByPatientAt,
  );
  if (unreadFromDoctor.length > 0) {
    await prisma.doctorMessage.updateMany({
      where: {
        id: { in: unreadFromDoctor.map((m) => m.id) },
      },
      data: { readByPatientAt: new Date() },
    });
  }

  return NextResponse.json({
    messages: messages.map(serializeDoctorMessage),
    unreadFromDoctor: unreadFromDoctor.length,
  });
}

export async function POST(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    body?: unknown;
    assessmentId?: string;
  };

  const validationError = validateMessageBody(body.body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const text = (body.body as string).trim();
  let assessmentId: string | undefined;

  if (body.assessmentId) {
    const assessment = await prisma.assessment.findFirst({
      where: { id: body.assessmentId, patientId: patient.id },
      select: { id: true },
    });
    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }
    assessmentId = assessment.id;
  }

  const message = await prisma.doctorMessage.create({
    data: {
      patientId: patient.id,
      assessmentId,
      senderRole: "patient",
      body: text,
      readByPatientAt: new Date(),
    },
  });

  return NextResponse.json({
    message: serializeDoctorMessage(message),
  });
}
