import type { ChallengeResults } from "@/lib/types";
import type { DietPlan } from "@/lib/recommendations";
import { getDietPlan } from "@/lib/recommendations";
import { prisma } from "@/lib/db";

export type StoredDietPlan = DietPlan & {
  doctorNotes?: string;
};

export function buildDietPlanFromResults(results: ChallengeResults): StoredDietPlan {
  return { ...getDietPlan(results), doctorNotes: "" };
}

export function parseStoredDietPlan(planJson: string): StoredDietPlan {
  return JSON.parse(planJson) as StoredDietPlan;
}

export function serializeStoredDietPlan(plan: StoredDietPlan): string {
  return JSON.stringify(plan);
}

export async function ensureDietPlanForAssessment(
  assessmentId: string,
  patientId: string,
  resultsJson: string,
) {
  const existing = await prisma.patientDietPlan.findUnique({
    where: { assessmentId },
  });
  if (existing) return existing;

  const results = JSON.parse(resultsJson) as ChallengeResults;
  const plan = buildDietPlanFromResults(results);

  return prisma.patientDietPlan.create({
    data: {
      patientId,
      assessmentId,
      planJson: serializeStoredDietPlan(plan),
    },
  });
}

export async function getLatestPatientDietPlan(patientId: string) {
  return prisma.patientDietPlan.findFirst({
    where: { patientId },
    orderBy: { updatedAt: "desc" },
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
  });
}
