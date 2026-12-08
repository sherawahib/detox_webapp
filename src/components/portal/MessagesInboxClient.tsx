"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/portal-format";
import { cn } from "@/lib/utils";

type Thread = {
  patientId: string;
  patientName: string;
  email: string;
  lastMessageAt: string;
  lastMessagePreview: string;
  lastSenderRole: "patient" | "doctor";
  unreadCount: number;
};

export function MessagesInboxClient() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/portal/messages")
      .then((res) => res.json())
      .then((data: { threads: Thread[] }) => setThreads(data.threads ?? []))
      .catch(() => setThreads([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-sky-700">Loading inbox…</p>;
  }

  if (threads.length === 0) {
    return (
      <div className="rounded-2xl border border-sky-200/60 bg-white p-8 text-center shadow-sm">
        <p className="text-[#1e3a5f] font-medium">No patient messages yet</p>
        <p className="mt-2 text-sm text-sky-700">
          When patients send a message after completing an assessment, it will
          appear here.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {threads.map((t) => (
        <li key={t.patientId}>
          <Link
            href={`/portal/patients/${t.patientId}?tab=messages`}
            className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-sky-200/60 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-[#1e3a5f]">{t.patientName}</p>
                {t.unreadCount > 0 && (
                  <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    {t.unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-xs text-sky-600">{t.email}</p>
              <p
                className={cn(
                  "mt-2 text-sm",
                  t.unreadCount > 0 ? "font-medium text-[#1e3a5f]" : "text-sky-700",
                )}
              >
                {t.lastSenderRole === "patient" ? "" : "You: "}
                {t.lastMessagePreview}
              </p>
            </div>
            <p className="shrink-0 text-xs text-sky-500">
              {formatDateTime(t.lastMessageAt)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
