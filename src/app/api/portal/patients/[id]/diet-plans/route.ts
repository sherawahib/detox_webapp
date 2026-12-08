import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import { parseStoredDietPlan } from "@/lib/diet-plan-service";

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

  const plans = await prisma.patientDietPlan.findMany({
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

  return NextResponse.json({
    plans: plans.map((p) => ({
      id: p.id,
      assessmentId: p.assessmentId,
      customizedAt: p.customizedAt?.toISOString() ?? null,
      updatedAt: p.updatedAt.toISOString(),
      plan: parseStoredDietPlan(p.planJson),
      assessment: {
        ...p.assessment,
        completedAt: p.assessment.completedAt.toISOString(),
      },
    })),
  });
}
