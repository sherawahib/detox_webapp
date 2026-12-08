import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";

export async function POST(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { token, platform } = (await request.json()) as {
    token?: string;
    platform?: string;
  };

  if (!token?.trim()) {
    return NextResponse.json({ error: "Push token is required" }, { status: 400 });
  }

  await prisma.pushToken.upsert({
    where: { token: token.trim() },
    create: {
      patientId: patient.id,
      token: token.trim(),
      platform: platform ?? null,
    },
    update: {
      patientId: patient.id,
      platform: platform ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { token } = (await request.json()) as { token?: string };
  if (token) {
    await prisma.pushToken.deleteMany({
      where: { patientId: patient.id, token: token.trim() },
    });
  } else {
    await prisma.pushToken.deleteMany({ where: { patientId: patient.id } });
  }

  return NextResponse.json({ ok: true });
}
