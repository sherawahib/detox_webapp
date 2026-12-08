import { NextResponse } from "next/server";
import { CATEGORIES, FREQUENCY_OPTIONS, TOTAL_QUESTIONS } from "@/lib/questionnaire";
import { DETOX_PACKAGES } from "@/lib/packages";

export async function GET() {
  return NextResponse.json({
    categories: CATEGORIES,
    frequencyOptions: FREQUENCY_OPTIONS,
    totalQuestions: TOTAL_QUESTIONS,
    packages: DETOX_PACKAGES.map((p) => ({
      package: p.package,
      sessions: p.sessions,
      toxicLevelLabel: p.toxicLevelLabel,
      pointMin: p.pointMin,
      pointMax: p.pointMax,
    })),
  });
}
