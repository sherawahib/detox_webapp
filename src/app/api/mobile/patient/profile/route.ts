import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ patient });
}

export async function PATCH(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    firstName?: string;
    lastName?: string;
    phone?: string;
    dateOfBirth?: string;
  };

  const updated = await prisma.patient.update({
    where: { id: patient.id },
    data: {
      ...(body.firstName?.trim() ? { firstName: body.firstName.trim() } : {}),
      ...(body.lastName?.trim() ? { lastName: body.lastName.trim() } : {}),
      ...(body.phone !== undefined ? { phone: body.phone.trim() || null } : {}),
      ...(body.dateOfBirth !== undefined
        ? { dateOfBirth: body.dateOfBirth || null }
        : {}),
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      dateOfBirth: true,
    },
  });

  return NextResponse.json({ ok: true, patient: updated });
}
