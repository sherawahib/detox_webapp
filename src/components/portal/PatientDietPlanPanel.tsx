"use client";

import { useCallback, useEffect, useState } from "react";
import type { StoredDietPlan } from "@/lib/diet-plan-service";
import { formatDateTime } from "@/lib/portal-format";

type AssessmentOption = {
  id: string;
  toxicLevelPercent: number;
  toxicLevelLabel: string;
  completedAt: string;
  packageNumber: number;
};

type Props = {
  patientId: string;
  assessments: AssessmentOption[];
};

function linesToList(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function listToLines(items: string[]): string {
  return items.join("\n");
}

export function PatientDietPlanPanel({ patientId, assessments }: Props) {
  const [assessmentId, setAssessmentId] = useState(assessments[0]?.id ?? "");
  const [plan, setPlan] = useState<StoredDietPlan | null>(null);
  const [assessment, setAssessment] = useState<AssessmentOption | null>(null);
  const [customizedAt, setCustomizedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!assessmentId) {
      setPlan(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/portal/patients/${patientId}/diet-plans/${assessmentId}`,
      );
      const data = (await res.json()) as {
        plan?: StoredDietPlan;
        assessment?: AssessmentOption;
        customizedAt?: string | null;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to load diet plan");
      setPlan(data.plan ?? null);
      setAssessment(data.assessment ?? null);
      setCustomizedAt(data.customizedAt ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load diet plan");
    } finally {
      setLoading(false);
    }
  }, [patientId, assessmentId]);

  useEffect(() => {
    if (assessments.length > 0 && !assessmentId) {
      setAssessmentId(assessments[0].id);
    }
  }, [assessments, assessmentId]);

  useEffect(() => {
    load();
  }, [load]);

  async function savePlan(nextPlan: StoredDietPlan) {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch(
        `/api/portal/patients/${patientId}/diet-plans/${assessmentId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: nextPlan }),
        },
      );
      const data = (await res.json()) as {
        plan?: StoredDietPlan;
        customizedAt?: string | null;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to save diet plan");
      setPlan(data.plan ?? nextPlan);
      setCustomizedAt(data.customizedAt ?? new Date().toISOString());
      setMessage("Diet plan saved. The patient will see it live in their app.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save diet plan");
    } finally {
      setSaving(false);
    }
  }

  async function resetToTemplate() {
    if (!confirm("Reset this diet plan to the toxic-level template?")) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/portal/patients/${patientId}/diet-plans/${assessmentId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resetToTemplate: true }),
        },
      );
      const data = (await res.json()) as {
        plan?: StoredDietPlan;
        customizedAt?: string | null;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to reset diet plan");
      setPlan(data.plan ?? null);
      setCustomizedAt(data.customizedAt ?? null);
      setMessage("Reset to toxic-level template.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to reset diet plan");
    } finally {
      setSaving(false);
    }
  }

  if (assessments.length === 0) {
    return (
      <p className="text-sm text-sky-700">
        No assessments yet. A diet plan is created after the patient completes a
        detox assessment.
      </p>
    );
  }

  if (loading || !plan) {
    return <p className="text-sm text-sky-700">Loading diet plan…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1e3a5f]">
            Patient diet plan
          </h2>
          <p className="mt-1 text-sm text-sky-700">
            Customize the detox diet for this patient based on their toxic load.
            Changes appear live in the mobile app.
          </p>
        </div>
        <div>
          <label
            htmlFor="diet-assessment"
            className="mb-1 block text-xs font-medium text-sky-600"
          >
            Assessment
          </label>
          <select
            id="diet-assessment"
            value={assessmentId}
            onChange={(e) => setAssessmentId(e.target.value)}
            className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-[#1e3a5f]"
          >
            {assessments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.toxicLevelLabel} ({a.toxicLevelPercent.toFixed(1)}%) ·{" "}
                {formatDateTime(a.completedAt)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {assessment && (
        <div className="rounded-xl border border-teal-200/60 bg-teal-50/50 px-4 py-3 text-sm text-teal-900">
          Based on <strong>{assessment.toxicLevelLabel}</strong> toxic load (
          {assessment.toxicLevelPercent.toFixed(1)}%) · Package{" "}
          {assessment.packageNumber}
          {customizedAt && (
            <span className="ml-2 text-teal-700">
              · Last updated {formatDateTime(customizedAt)}
            </span>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Field
            label="Plan title"
            value={plan.title}
            onChange={(title) => setPlan({ ...plan, title })}
          />
          <Field
            label="Summary"
            value={plan.summary}
            onChange={(summary) => setPlan({ ...plan, summary })}
            multiline
          />
          <Field
            label="Doctor notes (shown to patient)"
            value={plan.doctorNotes ?? ""}
            onChange={(doctorNotes) => setPlan({ ...plan, doctorNotes })}
            multiline
          />
          <Field
            label="Foods to eat more of (one per line: Name | benefit | emoji)"
            value={plan.eat
              .map((e) => `${e.name} | ${e.benefit} | ${e.icon}`)
              .join("\n")}
            onChange={(text) =>
              setPlan({
                ...plan,
                eat: linesToList(text).map((line) => {
                  const [name = "", benefit = "", icon = "🥗"] = line
                    .split("|")
                    .map((s) => s.trim());
                  return { name, benefit, icon };
                }),
              })
            }
            multiline
            rows={6}
          />
        </div>

        <div className="space-y-4">
          <Field
            label="Reduce or avoid (one per line)"
            value={listToLines(plan.avoid)}
            onChange={(text) => setPlan({ ...plan, avoid: linesToList(text) })}
            multiline
            rows={5}
          />
          <Field
            label="Hydration (one per line)"
            value={listToLines(plan.hydration)}
            onChange={(text) =>
              setPlan({ ...plan, hydration: linesToList(text) })
            }
            multiline
            rows={4}
          />
          <Field
            label="Daily wellness tips (one per line)"
            value={listToLines(plan.dailyTips)}
            onChange={(text) =>
              setPlan({ ...plan, dailyTips: linesToList(text) })
            }
            multiline
            rows={5}
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-teal-700">{message}</p>}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => savePlan(plan)}
          className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save & publish to patient"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={resetToTemplate}
          className="rounded-lg border border-sky-200 bg-white px-5 py-2.5 text-sm font-medium text-sky-800 hover:bg-sky-50 disabled:opacity-50"
        >
          Reset to toxic-level template
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-sky-800">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm text-[#1e3a5f] shadow-sm outline-none ring-teal-600 focus:ring-2"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm text-[#1e3a5f] shadow-sm outline-none ring-teal-600 focus:ring-2"
        />
      )}
    </div>
  );
}
