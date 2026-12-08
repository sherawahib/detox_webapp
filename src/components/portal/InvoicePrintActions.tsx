"use client";

import Link from "next/link";
import { useState } from "react";
import { MarkInvoicePaidButton } from "@/components/portal/MarkInvoicePaidButton";

interface InvoicePrintActionsProps {
  invoiceId: string;
  status: string;
}

export function InvoicePrintActions({ invoiceId, status }: InvoicePrintActionsProps) {
  const [currentStatus] = useState(status);

  return (
    <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-3">
      <Link
        href="/portal/invoices"
        className="text-sm font-medium text-teal-700 hover:text-teal-900"
      >
        ← Back to invoices
      </Link>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
      >
        Print / Save PDF
      </button>
      {currentStatus !== "paid" && (
        <MarkInvoicePaidButton invoiceId={invoiceId} status={currentStatus} />
      )}
      {currentStatus === "paid" && (
        <span className="text-sm font-medium text-teal-700">Paid</span>
      )}
    </div>
  );
}
