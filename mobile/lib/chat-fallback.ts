import { localChatOverride } from "@/lib/clinic";

type Entry = { patterns: string[]; answer: string };

const ENTRIES: Entry[] = [
  {
    patterns: ["toxic", "burden", "load", "score", "percent"],
    answer:
      "Toxic burden is your symptom score across 8 body systems (63 questions). Lower is better. Retake the Detox Challenge to update your %.",
  },
  {
    patterns: ["challenge", "test", "assessment", "questionnaire"],
    answer:
      "Tap **Detox** (center tab) to start the 63-question assessment. Results show toxic %, charts, and diet recommendations.",
  },
  {
    patterns: ["location", "address", "where", "directions", "clinic", "map", "suite"],
    answer:
      "I can't share the clinic street address or map details. Use in-app messaging to coordinate with the care team.",
  },
  {
    patterns: ["diet", "eat", "food", "nutrition"],
    answer:
      "Your personalized diet plan appears after completing the Detox Challenge. Focus on whole foods, hydration, and foods matched to your highest symptom categories.",
  },
  {
    patterns: ["invoice", "payment", "bill", "pay"],
    answer:
      "Open **Invoices** from quick actions or Settings. Report payment when done — the clinic confirms and marks it paid.",
  },
  {
    patterns: ["hours", "phone", "contact", "call", "email", "telephone"],
    answer:
      "I don't share phone numbers, email, or street addresses. Use in-app messaging or Invoices to reach the care team.",
  },
  {
    patterns: ["doctor", "gavish", "shlomi", "therapy", "detox therapy", "owner", "practitioner", "who is"],
    answer:
      "Care is provided anonymously through the Health Challenge Test clinical team. I do not share owner or practitioner personal names.",
  },
  {
    patterns: ["book", "booking", "appointment", "schedule"],
    answer:
      "Use **Book Session** in the app or **Message care team**. I never share practitioner names, address, or phone.",
  },
  {
    patterns: ["hello", "hi", "hey", "help"],
    answer:
      "I'm your Health Challenge Test Coach. Ask about toxic load, the detox test, diet, or invoices. I keep care anonymous — no names, address, or phone.",
  },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}

function score(message: string, patterns: string[]) {
  const n = normalize(message);
  let total = 0;
  for (const p of patterns) {
    const key = p.toLowerCase();
    if (n.includes(key)) total += 10;
    else if (key.split(" ").some((w) => w.length > 3 && n.includes(w))) total += 2;
  }
  return total;
}

export function buildOfflineChatReply(message: string, firstName?: string): string {
  const forced = localChatOverride(message, firstName);
  if (forced) {
    return `${forced}\n\n_(Privacy-safe reply — no names, address, or phone.)_`;
  }

  let best: Entry | null = null;
  let bestScore = 0;

  for (const entry of ENTRIES) {
    const s = score(message, entry.patterns);
    if (s > bestScore) {
      bestScore = s;
      best = entry;
    }
  }

  const prefix = firstName ? `${firstName}, ` : "";
  if (best && bestScore >= 2) {
    return `${prefix}${best.answer}\n\n_(Offline reply — reconnect for full AI Coach.)_`;
  }

  return (
    `${prefix}I'm your Health Challenge Test Coach. I can help with detox testing, toxic load, and diet tips. I do not share practitioner names, address, or phone.\n\n` +
    `_(Couldn't reach the server — showing offline help. Check your connection and API URL.)_`
  );
}
