import { NextResponse } from "next/server";
import { after } from "next/server";
import type { ChallengeResults } from "@/lib/types";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";
import {
  runAssessmentSideEffects,
  saveAssessmentFromResults,
} from "@/lib/portal-service";

export const maxDuration = 60;

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const assessments = await prisma.assessment.findMany({
    where: { patientId: patient.id },
    orderBy: { completedAt: "desc" },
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
    },
  });

  return NextResponse.json({ assessments });
}

export async function POST(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const results = (await request.json()) as ChallengeResults;
    const saved = await saveAssessmentFromResults(results, {
      patientId: patient.id,
      skipSideEffects: true,
    });

    if (!saved.isDuplicate) {
      after(async () => {
        try {
          await runAssessmentSideEffects(
            saved.assessment.id,
            saved.patient.id,
            saved.assessment.packageNumber,
            saved.assessment.packageSessions,
            saved.assessment.completedAt,
            saved.assessment.resultsJson,
          );
        } catch (error) {
          console.error("Deferred assessment side effects failed:", error);
        }
      });
    } else {
      after(async () => {
        try {
          const { ensureDietPlanForAssessment } = await import("@/lib/diet-plan-service");
          await ensureDietPlanForAssessment(
            saved.assessment.id,
            saved.patient.id,
            saved.assessment.resultsJson,
          );
        } catch (error) {
          console.error("Deferred diet plan ensure failed:", error);
        }
      });
    }

    return NextResponse.json({
      success: true,
      duplicate: saved.isDuplicate,
      assessment: {
        id: saved.assessment.id,
        toxicLevelPercent: saved.assessment.toxicLevelPercent,
        toxicLevelLabel: saved.assessment.toxicLevelLabel,
        packageNumber: saved.assessment.packageNumber,
        packageSessions: saved.assessment.packageSessions,
        grandTotal: saved.assessment.grandTotal,
        maxTotal: saved.assessment.maxTotal,
        completedAt: saved.assessment.completedAt,
      },
    });
  } catch (error) {
    console.error("Mobile assessment submit error:", error);
    return NextResponse.json(
      { error: "Failed to save assessment" },
      { status: 500 },
    );
  }
}
