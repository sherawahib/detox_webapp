import { NextResponse } from "next/server";
import { requirePatient } from "@/lib/patient-auth";
import {
  ensureDietPlanForAssessment,
  getLatestPatientDietPlan,
  parseStoredDietPlan,
} from "@/lib/diet-plan-service";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const assessmentId = url.searchParams.get("assessmentId");

  let record;
  if (assessmentId) {
    const assessment = await prisma.assessment.findFirst({
      where: { id: assessmentId, patientId: patient.id },
      select: {
        id: true,
        patientId: true,
        resultsJson: true,
        toxicLevelPercent: true,
        toxicLevelLabel: true,
        completedAt: true,
        packageNumber: true,
      },
    });
    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    const existing = await prisma.patientDietPlan.findUnique({
      where: { assessmentId },
    });
    record = existing
      ? await prisma.patientDietPlan.findUnique({
          where: { assessmentId },
          include: {
            assessment: {
              select: {
                id: true,
                toxicLevelPercent: true,
                toxicLevelLabel: true,
                completedAt: true,
                packageNumber: true,
              },
            },
          },
        })
      : await ensureDietPlanForAssessment(
          assessment.id,
          assessment.patientId,
          assessment.resultsJson,
        ).then((created) =>
          prisma.patientDietPlan.findUnique({
            where: { id: created.id },
            include: {
              assessment: {
                select: {
                  id: true,
                  toxicLevelPercent: true,
                  toxicLevelLabel: true,
                  completedAt: true,
                  packageNumber: true,
                },
              },
            },
          }),
        );
  } else {
    record = await getLatestPatientDietPlan(patient.id);
    if (!record) {
      const latestAssessment = await prisma.assessment.findFirst({
        where: { patientId: patient.id },
        orderBy: { completedAt: "desc" },
        select: {
          id: true,
          patientId: true,
          resultsJson: true,
          toxicLevelPercent: true,
          toxicLevelLabel: true,
          completedAt: true,
          packageNumber: true,
        },
      });
      if (latestAssessment) {
        await ensureDietPlanForAssessment(
          latestAssessment.id,
          latestAssessment.patientId,
          latestAssessment.resultsJson,
        );
        record = await getLatestPatientDietPlan(patient.id);
      }
    }
  }

  if (!record) {
    return NextResponse.json({ dietPlan: null });
  }

  return NextResponse.json({
    dietPlan: {
      id: record.id,
      assessmentId: record.assessmentId,
      customizedAt: record.customizedAt?.toISOString() ?? null,
      updatedAt: record.updatedAt.toISOString(),
      plan: parseStoredDietPlan(record.planJson),
      assessment: {
        id: record.assessment.id,
        toxicLevelPercent: record.assessment.toxicLevelPercent,
        toxicLevelLabel: record.assessment.toxicLevelLabel,
        packageNumber: record.assessment.packageNumber,
        completedAt: record.assessment.completedAt.toISOString(),
      },
    },
  });
}
