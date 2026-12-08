"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatDateTime } from "@/lib/portal-format";
import { cn } from "@/lib/utils";
import { MAX_MESSAGE_LENGTH } from "@/lib/doctor-messages";

type Message = {
  id: string;
  senderRole: "patient" | "doctor";
  body: string;
  assessmentId: string | null;
  createdAt: string;
};

interface PatientMessagesPanelProps {
  patientId: string;
  patientName: string;
}

export function PatientMessagesPanel({
  patientId,
  patientName,
}: PatientMessagesPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/portal/patients/${patientId}/messages`);
      if (!res.ok) throw new Error("Failed to load messages");
      const data = (await res.json()) as { messages: Message[] };
      setMessages(data.messages);
    } catch {
      setError("Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/portal/patients/${patientId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed }),
      });
      const data = (await res.json()) as { message?: Message; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to send reply");
        return;
      }
      if (data.message) {
        setMessages((prev) => [...prev, data.message!]);
      }
      setBody("");
    } catch {
      setError("Failed to send reply.");
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-sky-700">Loading messages…</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h2 className="mb-2 text-lg font-semibold text-[#1e3a5f]">
          Conversation with {patientName}
        </h2>
        <p className="mb-4 text-xs text-sky-600">
          Reply to patient questions about assessments, detox plans, and next
          steps.
        </p>

        <div className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto rounded-2xl border border-sky-200/60 bg-sky-50/40 p-4">
          {messages.length === 0 ? (
            <p className="text-sm text-sky-700">
              No messages yet. When this patient sends a message after an
              assessment, it will appear here.
            </p>
          ) : (
            messages.map((m) => {
              const fromDoctor = m.senderRole === "doctor";
              return (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm",
                    fromDoctor
                      ? "ml-auto bg-teal-600 text-white"
                      : "bg-white text-[#1e3a5f] ring-1 ring-sky-200/60",
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p
                    className={cn(
                      "mt-2 text-[10px]",
                      fromDoctor ? "text-teal-100" : "text-sky-500",
                    )}
                  >
                    {fromDoctor ? "You" : patientName} ·{" "}
                    {formatDateTime(m.createdAt)}
                  </p>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-[#1e3a5f]">
          Send reply
        </h2>
        <form onSubmit={sendReply} className="space-y-4">
          <div>
            <label
              htmlFor="doctor-reply"
              className="mb-2 block text-sm font-medium text-sky-800"
            >
              Your message
            </label>
            <textarea
              id="doctor-reply"
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Type your reply to the patient…"
              className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm text-[#1e3a5f] shadow-sm outline-none ring-teal-600 focus:ring-2"
            />
            <p className="mt-1 text-xs text-sky-500">
              {body.length}/{MAX_MESSAGE_LENGTH}
            </p>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
          >
            {sending ? "Sending…" : "Send reply"}
          </button>
        </form>
      </div>
    </div>
  );
}
