import { NextResponse } from "next/server";
import type { ChallengeResults } from "@/lib/types";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const assessment = await prisma.assessment.findFirst({
    where: { id, patientId: patient.id },
    select: {
      id: true,
      grandTotal: true,
      maxTotal: true,
      toxicLevelPercent: true,
      toxicLevelLabel: true,
      packageNumber: true,
      packageSessions: true,
      completedAt: true,
      createdAt: true,
      resultsJson: true,
    },
  });

  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  let results: ChallengeResults;
  try {
    results = JSON.parse(assessment.resultsJson) as ChallengeResults;
  } catch {
    return NextResponse.json({ error: "Invalid assessment data" }, { status: 500 });
  }

  return NextResponse.json({
    assessment: {
      id: assessment.id,
      grandTotal: assessment.grandTotal,
      maxTotal: assessment.maxTotal,
      toxicLevelPercent: assessment.toxicLevelPercent,
      toxicLevelLabel: assessment.toxicLevelLabel,
      packageNumber: assessment.packageNumber,
      packageSessions: assessment.packageSessions,
      completedAt: assessment.completedAt,
      createdAt: assessment.createdAt,
    },
    results,
  });
}
