import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import {
  buildDietPlanFromResults,
  ensureDietPlanForAssessment,
  parseStoredDietPlan,
  serializeStoredDietPlan,
  type StoredDietPlan,
} from "@/lib/diet-plan-service";
import type { ChallengeResults } from "@/lib/types";

type RouteContext = { params: Promise<{ id: string; assessmentId: string }> };

function isValidPlan(body: unknown): body is StoredDietPlan {
  if (!body || typeof body !== "object") return false;
  const p = body as StoredDietPlan;
  return (
    typeof p.title === "string" &&
    typeof p.summary === "string" &&
    Array.isArray(p.eat) &&
    Array.isArray(p.avoid) &&
    Array.isArray(p.hydration) &&
    Array.isArray(p.dailyTips)
  );
}

export async function GET(_request: Request, context: RouteContext) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: patientId, assessmentId } = await context.params;

  const assessment = await prisma.assessment.findFirst({
    where: { id: assessmentId, patientId },
    select: {
      id: true,
      toxicLevelPercent: true,
      toxicLevelLabel: true,
      completedAt: true,
      packageNumber: true,
      resultsJson: true,
    },
  });
  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  let record = await prisma.patientDietPlan.findUnique({
    where: { assessmentId },
  });
  if (!record) {
    record = await ensureDietPlanForAssessment(
      assessment.id,
      patientId,
      assessment.resultsJson,
    );
  }

  return NextResponse.json({
    id: record.id,
    assessmentId: record.assessmentId,
    customizedAt: record.customizedAt?.toISOString() ?? null,
    updatedAt: record.updatedAt.toISOString(),
    plan: parseStoredDietPlan(record.planJson),
    assessment: {
      id: assessment.id,
      toxicLevelPercent: assessment.toxicLevelPercent,
      toxicLevelLabel: assessment.toxicLevelLabel,
      packageNumber: assessment.packageNumber,
      completedAt: assessment.completedAt.toISOString(),
    },
  });
}

export async function PUT(request: Request, context: RouteContext) {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: patientId, assessmentId } = await context.params;

  const assessment = await prisma.assessment.findFirst({
    where: { id: assessmentId, patientId },
    select: { id: true, resultsJson: true },
  });
  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  const body = (await request.json()) as {
    plan?: StoredDietPlan;
    resetToTemplate?: boolean;
  };

  let plan: StoredDietPlan;
  if (body.resetToTemplate) {
    plan = buildDietPlanFromResults(
      JSON.parse(assessment.resultsJson) as ChallengeResults,
    );
  } else if (!isValidPlan(body.plan)) {
    return NextResponse.json({ error: "Invalid diet plan" }, { status: 400 });
  } else {
    plan = body.plan;
  }

  const record = await prisma.patientDietPlan.upsert({
    where: { assessmentId },
    create: {
      patientId,
      assessmentId,
      planJson: serializeStoredDietPlan(plan),
      customizedAt: new Date(),
    },
    update: {
      planJson: serializeStoredDietPlan(plan),
      customizedAt: new Date(),
    },
  });

  return NextResponse.json({
    id: record.id,
    assessmentId: record.assessmentId,
    customizedAt: record.customizedAt?.toISOString() ?? null,
    updatedAt: record.updatedAt.toISOString(),
    plan: parseStoredDietPlan(record.planJson),
  });
}
