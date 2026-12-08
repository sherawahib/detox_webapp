"use client";

import { useState } from "react";
import Link from "next/link";
import { PatientReminderButton } from "@/components/portal/PatientReminderButton";
import { CreateInvoiceForm } from "@/components/portal/CreateInvoiceForm";
import {
  InvoiceStatusBadge,
  MarkInvoicePaidButton,
} from "@/components/portal/MarkInvoicePaidButton";
import { GeneratePackageSessionsButton } from "@/components/portal/GeneratePackageSessionsButton";
import { formatCurrency, formatDateTime } from "@/lib/portal-format";
import { PatientDietPlanPanel } from "@/components/portal/PatientDietPlanPanel";
import { PatientMessagesPanel } from "@/components/portal/PatientMessagesPanel";
import { CustomerProductsPanel } from "@/components/portal/CustomerProductsPanel";
import { cn } from "@/lib/utils";
import type { OrderItemPayload, RankedRecommendation } from "@/lib/wellness-products";

type Assessment = {
  id: string;
  grandTotal: number;
  maxTotal: number;
  toxicLevelPercent: number;
  toxicLevelLabel: string;
  packageNumber: number;
  packageSessions: number;
  completedAt: string | Date;
  followUpSentAt: string | Date | null;
  scheduledSessionCount: number;
  results: Record<string, unknown>;
};

type Session = {
  id: string;
  scheduledAt: string | Date;
  durationMins: number;
  notes: string | null;
  status: string;
  sessionIndex: number | null;
  assessmentId: string | null;
  patientReminderSentAt: string | Date | null;
  doctorReminderSentAt: string | Date | null;
};

type Invoice = {
  id: string;
  invoiceNumber: string;
  amount: number;
  description: string;
  status: string;
  issuedAt: string | Date;
  dueAt: string | Date | null;
  patientPaidAt?: string | Date | null;
  paidAt?: string | Date | null;
};

type ProductAssessmentView = {
  id: string;
  toxicLevelPercent: number;
  toxicLevelLabel: string;
  packageNumber: number;
  completedAt: string | Date;
  categories: Array<{ categoryId: string; name: string; percent: number }>;
  recommendations: RankedRecommendation[];
};

type ProductOrderView = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string | Date;
  items: OrderItemPayload[];
};

const TABS = ["Assessments", "Products", "Diet Plan", "Messages", "Invoices"] as const;

interface PatientDetailTabsProps {
  patientId: string;
  patientName: string;
  assessments: Assessment[];
  sessions: Session[];
  invoices: Invoice[];
  productAssessments?: ProductAssessmentView[];
  productOrders?: ProductOrderView[];
  initialTab?: (typeof TABS)[number];
}

export function PatientDetailTabs({
  patientId,
  patientName,
  assessments,
  sessions: _sessions,
  invoices,
  productAssessments = [],
  productOrders = [],
  initialTab = "Assessments",
}: PatientDetailTabsProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>(initialTab);
  const [invoiceList, setInvoiceList] = useState(invoices);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-sky-200">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "border-b-2 px-4 py-3 text-sm font-medium transition",
              tab === t
                ? "border-teal-600 text-teal-700"
                : "border-transparent text-sky-600 hover:text-teal-700",
            )}
          >
            {t}
            {t === "Products" &&
              ` (${productAssessments.reduce((n, a) => n + a.recommendations.length, 0)})`}
            {t === "Invoices" && ` (${invoiceList.length})`}
          </button>
        ))}
        <div className="ml-auto pb-3">
          <PatientReminderButton patientId={patientId} />
        </div>
      </div>

      {tab === "Assessments" && (
        <div className="space-y-4">
          {assessments.length === 0 ? (
            <p className="text-sky-700">No assessments recorded.</p>
          ) : (
            assessments.map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-sky-200/60 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-[#1e3a5f]">
                      {a.toxicLevelLabel}
                    </p>
                    <p className="text-sm text-sky-700">
                      Score: {a.grandTotal}/{a.maxTotal} (
                      {Number(a.toxicLevelPercent).toFixed(1)}%)
                    </p>
                    <p className="text-sm text-sky-700">
                      Recommended Package {a.packageNumber} — {a.packageSessions}{" "}
                      sessions
                    </p>
                    <p className="mt-1 text-xs text-sky-500">
                      Completed {formatDateTime(a.completedAt)}
                    </p>
                    {a.followUpSentAt && (
                      <p className="text-xs text-teal-600">
                        Reminder sent {formatDateTime(a.followUpSentAt)}
                      </p>
                    )}
                    {a.scheduledSessionCount > 0 ? (
                      <p className="mt-2 text-xs text-teal-700">
                        {a.scheduledSessionCount} package appointment
                        {a.scheduledSessionCount === 1 ? "" : "s"} on file
                      </p>
                    ) : (
                      <div className="mt-3">
                        <GeneratePackageSessionsButton
                          patientId={patientId}
                          assessmentId={a.id}
                          sessionCount={a.packageSessions}
                        />
                      </div>
                    )}
                  </div>
                  <Link
                    href={`/portal/patients/${patientId}/results/${a.id}`}
                    className="shrink-0 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700"
                  >
                    View complete result
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "Products" && (
        <CustomerProductsPanel
          patientId={patientId}
          assessments={productAssessments}
          orders={productOrders}
        />
      )}

      {tab === "Diet Plan" && (
        <PatientDietPlanPanel
          patientId={patientId}
          assessments={assessments.map((a) => ({
            id: a.id,
            toxicLevelPercent: a.toxicLevelPercent,
            toxicLevelLabel: a.toxicLevelLabel,
            completedAt:
              typeof a.completedAt === "string"
                ? a.completedAt
                : a.completedAt.toISOString(),
            packageNumber: a.packageNumber,
          }))}
        />
      )}

      {tab === "Messages" && (
        <PatientMessagesPanel patientId={patientId} patientName={patientName} />
      )}

      {tab === "Invoices" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-lg font-semibold text-[#1e3a5f]">
              Create invoice
            </h2>
            <CreateInvoiceForm
              patientId={patientId}
              defaultDescription={`Health Challenge Test detox treatment — ${patientName}`}
              onCreated={(invoice) => setInvoiceList((prev) => [invoice, ...prev])}
            />
          </div>
          <div>
            <h2 className="mb-4 text-lg font-semibold text-[#1e3a5f]">Invoices</h2>
            {invoiceList.length === 0 ? (
              <p className="text-sm text-sky-700">No invoices yet.</p>
            ) : (
              <ul className="space-y-3">
                {invoiceList.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200/60 bg-white p-4"
                  >
                    <div>
                      <p className="font-medium text-[#1e3a5f]">
                        {inv.invoiceNumber}
                      </p>
                      <p className="text-sm text-sky-700">{inv.description}</p>
                      <p className="text-sm font-semibold text-teal-700">
                        {formatCurrency(inv.amount)}
                      </p>
                      <div className="mt-2">
                        <InvoiceStatusBadge status={inv.status} />
                      </div>
                      {inv.patientPaidAt && (
                        <p className="mt-1 text-xs text-amber-700">
                          Patient reported {formatDateTime(inv.patientPaidAt)}
                        </p>
                      )}
                      {inv.paidAt && (
                        <p className="mt-1 text-xs text-emerald-700">
                          Confirmed paid {formatDateTime(inv.paidAt)}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/portal/invoices/${inv.id}/print`}
                        target="_blank"
                        className="rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white hover:bg-teal-700"
                      >
                        Print
                      </Link>
                      <MarkInvoicePaidButton
                        invoiceId={inv.id}
                        status={inv.status}
                        compact
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
