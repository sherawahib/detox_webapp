import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePatient } from "@/lib/patient-auth";
import {
  getLatestPatientDietPlan,
  parseStoredDietPlan,
} from "@/lib/diet-plan-service";

type CategoryRow = {
  categoryId: string;
  name: string;
  percent: number;
  score: number;
  maxScore: number;
};

function parseCategories(resultsJson: string | null): CategoryRow[] {
  if (!resultsJson) return [];
  try {
    const parsed = JSON.parse(resultsJson) as {
      categories?: Array<{
        categoryId?: string;
        name: string;
        percent: number;
        score: number;
        maxScore: number;
      }>;
    };
    return (parsed.categories ?? [])
      .map((c) => ({
        categoryId: (c.categoryId ?? (c as { id?: string }).id ?? "").trim(),
        name: c.name,
        percent: c.percent,
        score: c.score,
        maxScore: c.maxScore,
      }))
      .filter((c) => c.categoryId.length > 0)
      .sort((a, b) => b.percent - a.percent);
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();

    const [
      latestAssessment,
      assessmentHistory,
      upcomingSessions,
      pendingInvoices,
      assessmentCount,
      completedSessions,
      totalSessions,
      latestDietPlan,
    ] = await Promise.all([
    prisma.assessment.findFirst({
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
        resultsJson: true,
      },
    }),
    prisma.assessment.findMany({
      where: { patientId: patient.id },
      orderBy: { completedAt: "desc" },
      take: 6,
      select: {
        id: true,
        toxicLevelPercent: true,
        toxicLevelLabel: true,
        packageNumber: true,
        completedAt: true,
      },
    }),
    prisma.session.findMany({
      where: {
        patientId: patient.id,
        status: "scheduled",
        scheduledAt: { gte: now },
      },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    prisma.invoice.count({
      where: { patientId: patient.id, status: "pending" },
    }),
    prisma.assessment.count({ where: { patientId: patient.id } }),
    prisma.session.count({
      where: { patientId: patient.id, status: "completed" },
    }),
    prisma.session.count({ where: { patientId: patient.id } }),
    getLatestPatientDietPlan(patient.id).catch(() => null),
    ]);

    const categoryBreakdown = latestAssessment
    ? parseCategories(latestAssessment.resultsJson)
    : [];

  const previousPercent =
    assessmentHistory.length > 1 ? assessmentHistory[1].toxicLevelPercent : null;
  const trendDelta =
    latestAssessment && previousPercent != null
      ? latestAssessment.toxicLevelPercent - previousPercent
      : null;

  return NextResponse.json({
    patient,
    latestAssessment: latestAssessment
      ? {
          id: latestAssessment.id,
          toxicLevelLabel: latestAssessment.toxicLevelLabel,
          toxicLevelPercent: latestAssessment.toxicLevelPercent,
          packageNumber: latestAssessment.packageNumber,
          packageSessions: latestAssessment.packageSessions,
          grandTotal: latestAssessment.grandTotal,
          maxTotal: latestAssessment.maxTotal,
          completedAt: latestAssessment.completedAt,
        }
      : null,
    assessmentHistory: assessmentHistory.map((a) => ({
      id: a.id,
      toxicLevelPercent: a.toxicLevelPercent,
      toxicLevelLabel: a.toxicLevelLabel,
      packageNumber: a.packageNumber,
      completedAt: a.completedAt,
    })),
    categoryBreakdown,
    trendDelta,
    upcomingSessions,
    pendingInvoices,
    assessmentCount,
    completedSessions,
    totalSessions,
    dietPlan: latestDietPlan
      ? {
          id: latestDietPlan.id,
          assessmentId: latestDietPlan.assessmentId,
          title: parseStoredDietPlan(latestDietPlan.planJson).title,
          customizedAt: latestDietPlan.customizedAt?.toISOString() ?? null,
          updatedAt: latestDietPlan.updatedAt.toISOString(),
          toxicLevelLabel: latestDietPlan.assessment.toxicLevelLabel,
          toxicLevelPercent: latestDietPlan.assessment.toxicLevelPercent,
        }
      : null,
  });
  } catch (error) {
    console.error("Dashboard load error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 },
    );
  }
}
