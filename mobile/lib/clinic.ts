/** Patient-facing clinic info — no owner name, address, or phone. */
export const FALLBACK_CLINIC = {
  name: "Health Challenge Test Wellness Center",
  doctorName: "Anonymous",
  phone: "",
  email: "",
  address: {
    line1: "Available via in-app messaging",
    line2: "South Florida",
  },
  coordinates: {
    latitude: 25.7617,
    longitude: -80.1918,
  },
  hours: "Mon–Fri 9:00 AM – 6:00 PM (US Eastern)",
  mapsUrl: "",
};

export type AnonymousClinic = typeof FALLBACK_CLINIC;

const ANONYMOUS_REPLY =
  "Care is provided anonymously through the Health Challenge Test clinical team. I do not share any owner name, doctor name, street address, or phone number. Please use in-app messaging only.";

const BOOKING_REPLY =
  "To book detox therapy, open **Book Session** in the app (when booking is enabled) or use **Message care team**. Sessions are with the anonymous care team — I never share practitioner names, clinic address, or phone numbers.";

/** Always strip identity/contact fields from API clinic payloads. */
export function toAnonymousClinic(
  partial?: Partial<AnonymousClinic>,
): AnonymousClinic {
  return {
    ...FALLBACK_CLINIC,
    name: partial?.name?.trim() || FALLBACK_CLINIC.name,
    hours: partial?.hours?.trim() || FALLBACK_CLINIC.hours,
  };
}

/** Strip owner name / address / phone from chat or UI text. */
export function sanitizePatientFacingText(text: string): string {
  let cleaned = text
    .replace(/\bDr\.?\s*Shlomi\s*Gavish(?:\s*,?\s*DOM,?\s*AP)?\b/gi, "Anonymous")
    .replace(/\bShlomi\s*Gavish\b/gi, "Anonymous")
    .replace(/\bDr\.?\s*Gavish\b/gi, "Anonymous")
    .replace(/\bGavish\b/gi, "Anonymous")
    .replace(/\bShlomi\b/gi, "Anonymous")
    .replace(/\bDOM,?\s*AP\b/gi, "")
    .replace(/\(?(?:888)\)?[\s.-]*770[\s.-]*6887\b/g, "[contact via app]")
    .replace(/\b888[\s.-]*770[\s.-]*6887\b/g, "[contact via app]")
    .replace(/\+?1[\s.-]*888[\s.-]*770[\s.-]*6887\b/g, "[contact via app]")
    .replace(/acuactiv@gmail\.com/gi, "[contact via app]")
    .replace(/11098\s+Biscayne\s+Blvd[^.,\n]*/gi, "South Florida")
    .replace(/Suite\s*401-?4/gi, "")
    .replace(/Biscayne\s+Blvd\.?/gi, "the area")
    .replace(/Biscayne\s+Boulevard/gi, "the area")
    .replace(/Miami,?\s*FL\s*33161/gi, "South Florida")
    .replace(/AcuActiv\s+Miami/gi, "the clinic")
    .replace(/book(?:ing)?\s+(?:a\s+)?(?:session\s+)?with\s+(?:Dr\.?\s*)?Anonymous/gi, "book with the care team")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (
    /\b(gavish|shlomi|770[\s.-]*6887|biscayne|11098|acuactiv@gmail|33161)\b/i.test(
      cleaned,
    )
  ) {
    return ANONYMOUS_REPLY;
  }

  return cleaned;
}

/** Owner / doctor identity / address / phone — never send these to the live API. */
export function isPrivacyQuestion(message: string): boolean {
  return /\b(owner|owns|who\s+owns|gavish|shlomi|doctor\s+name|who\s+is\s+(my\s+)?(doctor|owner|practitioner)|practitioner\s+name|my\s+doctor|the\s+doctor|phone|call\s+(me|us|the\s+clinic)|telephone|contact\s+number|email\s+address|street\s+address|clinic\s+address|where\s+(are\s+you|is\s+the\s+clinic)|directions|suite\s*401|biscayne|11098|dom,?\s*ap)\b/i.test(
    message,
  );
}

/** Booking questions — answer locally so old API cannot say “book with Gavish”. */
export function isBookingQuestion(message: string): boolean {
  return /\b(book|booking|appointment|schedule|reserve|session\s+with|therapy\s+with|see\s+(the\s+)?doctor|visit\s+(the\s+)?doctor|consult)\b/i.test(
    message,
  );
}

export function privacyBlockedReply(firstName?: string | null): string {
  const prefix = firstName ? `${firstName}, ` : "";
  return `${prefix}${ANONYMOUS_REPLY}`;
}

export function bookingLocalReply(firstName?: string | null): string {
  const prefix = firstName ? `${firstName}, ` : "";
  return `${prefix}${BOOKING_REPLY}`;
}

/**
 * If this returns a string, the app must use it and MUST NOT call the live chat API.
 */
export function localChatOverride(
  message: string,
  firstName?: string | null,
): string | null {
  if (isPrivacyQuestion(message)) return privacyBlockedReply(firstName);
  if (isBookingQuestion(message)) return bookingLocalReply(firstName);
  return null;
}
