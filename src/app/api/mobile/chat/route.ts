import { NextResponse } from "next/server";
import { requirePatient } from "@/lib/patient-auth";
import {
  buildKnowledgeReply,
  getKnowledgeContextForPrompt,
  KNOWLEDGE_ENTRY_COUNT,
} from "@/lib/chat-knowledge";
import { TOTAL_QUESTIONS } from "@/lib/questionnaire";
import { env } from "@/lib/env";

const ANONYMOUS_OWNER_REPLY =
  "Care is provided anonymously through the Health Challenge Test clinical team. I do not share the owner name, doctor name, street address, or phone number. Please use in-app messaging, Book Session, or Invoices.";

const SYSTEM_PROMPT = `You are Health Challenge Test AI Coach, an anonymous wellness assistant for the Health Challenge Test app.
Help patients understand detox concepts, the ${TOTAL_QUESTIONS}-question Detox Challenge, toxic burden scores, diet tips, booking therapy, invoices, and app features.
Be warm, professional, and concise (under 120 words unless listing steps). Never diagnose or prescribe medication.

PRIVACY — HARD RULES (never break these):
- NEVER say any personal name for the owner, doctor, or practitioner (including Gavish, Shlomi, DOM, AP, or any real name).
- NEVER give street address, suite, city street, map link, phone number, or email.
- If asked who owns the clinic, who the doctor is, address, phone, or email: reply ONLY that care is anonymous and they should use in-app messaging.
- Refer only to "the clinic", "your care team", "Anonymous", or "Health Challenge Test".
- For medical emergencies say call 911 only.
You have access to ${KNOWLEDGE_ENTRY_COUNT}+ trained Q&A topics — use provided knowledge snippets when relevant.`;

const PRIVACY_RE =
  /\b(owner|owns|who\s+owns|gavish|shlomi|doctor\s+name|who\s+is\s+(my\s+)?(doctor|owner|practitioner)|practitioner\s+name|my\s+doctor|the\s+doctor|phone|call\s+(me|us|the\s+clinic)|telephone|contact\s+number|email\s+address|street\s+address|clinic\s+address|where\s+(are\s+you|is\s+the\s+clinic)|directions|suite\s*401|biscayne|11098|book|booking|appointment|schedule|reserve|consult)\b/i;

function isPrivacyQuestion(message: string): boolean {
  return PRIVACY_RE.test(message);
}

function localPrivacyOrBookingReply(message: string, firstName: string): string {
  const greeting = firstName ? `${firstName}, ` : "";
  if (/\b(book|booking|appointment|schedule|reserve|consult)\b/i.test(message) && !/\b(owner|gavish|shlomi|phone|address|biscayne)\b/i.test(message)) {
    return `${greeting}To book detox therapy, use **Book Session** in the app or **Message care team**. Care is anonymous — I never share practitioner names, clinic address, or phone numbers.`;
  }
  return `${greeting}${ANONYMOUS_OWNER_REPLY}`;
}

/** Final safety net — never return identity/contact leaks to the app. */
function sanitizeChatReply(text: string): string {
  const cleaned = text
    .replace(/\bDr\.?\s*Shlomi\s*Gavish(?:\s*,?\s*DOM,?\s*AP)?\b/gi, "Anonymous")
    .replace(/\bShlomi\s*Gavish\b/gi, "Anonymous")
    .replace(/\bDr\.?\s*Gavish\b/gi, "Anonymous")
    .replace(/\bGavish\b/gi, "Anonymous")
    .replace(/\bShlomi\b/gi, "Anonymous")
    .replace(/\(?(?:888)\)?[\s.-]*770[\s.-]*6887\b/g, "[contact via app]")
    .replace(/\b888[\s.-]*770[\s.-]*6887\b/g, "[contact via app]")
    .replace(/acuactiv@gmail\.com/gi, "[contact via app]")
    .replace(/11098\s+Biscayne\s+Blvd[^.,\n]*/gi, "South Florida")
    .replace(/Suite\s*401-?4/gi, "")
    .replace(/Biscayne\s+Blvd\.?/gi, "the area")
    .replace(/Biscayne\s+Boulevard/gi, "the area");

  if (
    /\b(gavish|shlomi|770[\s.-]*6887|biscayne|11098|acuactiv@gmail)\b/i.test(cleaned)
  ) {
    return ANONYMOUS_OWNER_REPLY;
  }

  return cleaned;
}

export async function POST(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { message, history } = (await request.json()) as {
    message?: string;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
  };

  if (!message?.trim()) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const trimmed = message.trim();

  // Never ask the model about owner / booking / address / phone — answer locally.
  if (isPrivacyQuestion(trimmed)) {
    return NextResponse.json({
      ok: true,
      reply: localPrivacyOrBookingReply(trimmed, patient.firstName),
      live: false,
      privacyBlocked: true,
    });
  }

  const knowledgeContext = getKnowledgeContextForPrompt(trimmed);
  const apiKey = env("OPENAI_API_KEY");

  if (apiKey) {
    try {
      const messages = [
        { role: "system" as const, content: SYSTEM_PROMPT + knowledgeContext },
        ...(history ?? []).slice(-10),
        { role: "user" as const, content: trimmed },
      ];

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env("OPENAI_MODEL") ?? "gpt-4o-mini",
          messages,
          max_tokens: 500,
          temperature: 0.4,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw =
          data.choices?.[0]?.message?.content?.trim() ??
          buildKnowledgeReply(trimmed, patient.firstName);

        return NextResponse.json({
          ok: true,
          reply: sanitizeChatReply(raw),
          live: true,
        });
      }
    } catch (error) {
      console.error("OpenAI chat error:", error);
    }
  }

  const reply = sanitizeChatReply(
    buildKnowledgeReply(trimmed, patient.firstName),
  );

  return NextResponse.json({
    ok: true,
    reply,
    live: false,
    knowledgeEntries: KNOWLEDGE_ENTRY_COUNT,
  });
}
