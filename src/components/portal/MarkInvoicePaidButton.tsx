"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  invoiceId: string;
  status: string;
  compact?: boolean;
};

export function MarkInvoicePaidButton({ invoiceId, status, compact }: Props) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState(status);
  const [loading, setLoading] = useState(false);

  if (currentStatus === "paid") {
    return (
      <span className="text-sm font-semibold text-emerald-700">Paid ✓</span>
    );
  }

  async function markPaid() {
    setLoading(true);
    const res = await fetch(`/api/portal/invoices/${invoiceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "paid" }),
    });
    setLoading(false);
    if (res.ok) {
      setCurrentStatus("paid");
      router.refresh();
    }
  }

  const label =
    currentStatus === "payment_submitted"
      ? loading
        ? "Confirming…"
        : "Confirm payment received"
      : loading
        ? "…"
        : "Mark as paid";

  return (
    <button
      type="button"
      onClick={markPaid}
      disabled={loading}
      className={
        compact
          ? "rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-60"
          : "rounded-lg border border-teal-600 px-4 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50 disabled:opacity-60"
      }
    >
      {label}
    </button>
  );
}

export function InvoiceStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-sky-100 text-sky-800",
    payment_submitted: "bg-amber-100 text-amber-900",
    paid: "bg-emerald-100 text-emerald-800",
  };
  const labels: Record<string, string> = {
    pending: "Awaiting payment",
    payment_submitted: "Patient paid — confirm",
    paid: "Paid",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status] ?? "bg-sky-100 text-sky-800"}`}
    >
      {labels[status] ?? status.replace(/_/g, " ")}
    </span>
  );
}
