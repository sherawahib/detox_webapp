import { getActiveApiUrl, resetActiveApiUrl } from "./api-url";
import { getToken } from "./auth-store";
import { isRemoteApiUrl } from "./config";
import { sanitizePatientFacingText, toAnonymousClinic, localChatOverride } from "./clinic";

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.auth !== false) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const baseUrl = await getActiveApiUrl();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 45000);

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Cannot reach")) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(
        isRemoteApiUrl(baseUrl)
          ? `Request timed out reaching ${baseUrl}. The server may be waking up — try again in a few seconds.`
          : `Request timed out reaching ${baseUrl}. Is npm run dev:api running on your PC?`,
      );
    }
    throw new Error(
      isRemoteApiUrl(baseUrl)
        ? `Network error reaching ${baseUrl}. Check your internet connection and try again.`
        : `Network error reaching ${baseUrl}. Same Wi‑Fi as PC? Test ${baseUrl}/api/mobile/clinic in your phone browser.`,
    );
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = (data as { error?: string }).error;
    if (res.status === 404) {
      throw new Error(
        msg ??
          `API not found (404). Is the backend running? Start it with: npm run dev:api`,
      );
    }
    if (res.status === 401) {
      throw new Error(msg ?? "Session expired — please sign in again");
    }
    throw new Error(msg ?? `Request failed (${res.status})`);
  }

  return data as T;
}

export const api = {
  register: (body: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) =>
    request<{ token: string; patient: Patient }>("/api/mobile/auth/register", {
      method: "POST",
      body,
      auth: false,
    }),

  login: (email: string, password: string) =>
    request<{ token: string; patient: Patient }>("/api/mobile/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),

  socialAuth: (
    provider: "google" | "apple",
    idToken: string,
    name?: { firstName?: string; lastName?: string },
  ) =>
    request<{ token: string; patient: Patient }>("/api/mobile/auth/social", {
      method: "POST",
      body: { provider, idToken, ...name },
      auth: false,
    }),

  me: () =>
    request<{ patient: Patient }>("/api/mobile/auth/login"),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/api/mobile/auth/forgot-password", {
      method: "POST",
      body: { email },
      auth: false,
    }),

  resetPassword: (token: string, password: string) =>
    request<{ message: string }>("/api/mobile/auth/reset-password", {
      method: "POST",
      body: { token, password },
      auth: false,
    }),

  dashboard: () => request<DashboardData>("/api/mobile/patient/dashboard"),

  clinic: async () => {
    try {
      const remote = await request<ClinicInfo>("/api/mobile/clinic", { auth: false });
      return toAnonymousClinic(remote);
    } catch {
      return toAnonymousClinic();
    }
  },

  questionnaire: () =>
    request<QuestionnaireData>("/api/mobile/questionnaire", { auth: false }),

  submitChallenge: (results: unknown) =>
    request<{ success: boolean; assessment?: AssessmentSummary }>(
      "/api/mobile/patient/assessments",
      {
        method: "POST",
        body: results,
        timeoutMs: 120000,
      },
    ),

  assessments: () =>
    request<{ assessments: AssessmentSummary[] }>("/api/mobile/patient/assessments"),

  assessment: (id: string) =>
    request<{ assessment: AssessmentSummary; results: AssessmentResults }>(
      `/api/mobile/patient/assessments/${id}`,
    ),

  bookSession: (scheduledAt: string, notes?: string) =>
    request<{ session: Session }>("/api/mobile/patient/sessions", {
      method: "POST",
      body: { scheduledAt, notes },
    }),

  sessions: () =>
    request<{ sessions: Session[] }>("/api/mobile/patient/sessions"),

  updateProfile: (body: Partial<Patient>) =>
    request<{ patient: Patient }>("/api/mobile/patient/profile", {
      method: "PATCH",
      body,
    }),

  chat: async (message: string, history: ChatMessage[]) => {
    const local = localChatOverride(message);
    if (local) {
      return { reply: local, live: false };
    }

    const res = await request<{ reply: string; live: boolean }>("/api/mobile/chat", {
      method: "POST",
      body: { message, history },
    });
    return {
      ...res,
      reply: sanitizePatientFacingText(res.reply ?? ""),
    };
  },

  registerPushToken: (token: string, platform: string) =>
    request<{ ok: boolean }>("/api/mobile/patient/push-token", {
      method: "POST",
      body: { token, platform },
    }),

  invoices: () =>
    request<{ invoices: InvoiceSummary[] }>("/api/mobile/patient/invoices"),

  invoice: (id: string) =>
    request<{ invoice: InvoiceDetail }>(`/api/mobile/patient/invoices/${id}`),

  reportInvoicePayment: (id: string) =>
    request<{ invoice: InvoiceSummary }>(`/api/mobile/patient/invoices/${id}`, {
      method: "PATCH",
      body: { action: "report_payment" },
    }),

  doctorMessages: () =>
    request<{ messages: DoctorMessage[]; unreadFromDoctor: number }>(
      "/api/mobile/patient/messages",
    ),

  sendDoctorMessage: (body: string, assessmentId?: string) =>
    request<{ message: DoctorMessage }>("/api/mobile/patient/messages", {
      method: "POST",
      body: { body, assessmentId },
    }),

  dietPlan: (assessmentId?: string) =>
    request<{ dietPlan: DietPlanPayload | null }>(
      assessmentId
        ? `/api/mobile/patient/diet-plan?assessmentId=${assessmentId}`
        : "/api/mobile/patient/diet-plan",
    ),

  productsSummary: () => request<ProductsSummary>("/api/mobile/products"),

  checkoutProducts: (body: {
    assessmentId?: string;
    items: Array<{ productId: string; quantity: number }>;
  }) =>
    request<{ ok: boolean; order: ProductOrder }>("/api/mobile/products", {
      method: "POST",
      body,
    }),
};

export type Patient = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  dateOfBirth?: string | null;
};

export type Session = {
  id: string;
  scheduledAt: string;
  durationMins: number;
  status: string;
  notes?: string | null;
};

export type DashboardData = {
  patient: Patient;
  latestAssessment?: {
    id: string;
    toxicLevelLabel: string;
    toxicLevelPercent: number;
    packageNumber: number;
    packageSessions: number;
    grandTotal: number;
    maxTotal: number;
    completedAt: string;
  } | null;
  assessmentHistory: Array<{
    id: string;
    toxicLevelPercent: number;
    toxicLevelLabel: string;
    packageNumber: number;
    completedAt: string;
  }>;
  categoryBreakdown: Array<{
    categoryId: string;
    name: string;
    percent: number;
    score: number;
    maxScore: number;
  }>;
  trendDelta: number | null;
  upcomingSessions: Session[];
  pendingInvoices: number;
  assessmentCount: number;
  completedSessions: number;
  totalSessions: number;
  dietPlan?: {
    id: string;
    assessmentId: string;
    title: string;
    customizedAt: string | null;
    updatedAt: string;
    toxicLevelLabel: string;
    toxicLevelPercent: number;
  } | null;
};

export type ClinicInfo = {
  name: string;
  doctorName: string;
  phone: string;
  email: string;
  address: { line1: string; line2: string };
  coordinates: { latitude: number; longitude: number };
  hours: string;
  mapsUrl: string;
};

export type QuestionnaireData = {
  categories: Array<{
    id: string;
    name: string;
    questions: Array<{ id: string; text: string }>;
  }>;
  frequencyOptions: Array<{
    value: number;
    label: string;
    shortLabel: string;
    emoji: string;
  }>;
  totalQuestions: number;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AssessmentSummary = {
  id: string;
  grandTotal: number;
  maxTotal: number;
  toxicLevelPercent: number;
  toxicLevelLabel: string;
  packageNumber: number;
  packageSessions: number;
  completedAt: string;
  createdAt?: string;
};

export type AssessmentResults = {
  personal: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    testDate?: string;
  };
  categories: Array<{
    categoryId: string;
    name: string;
    score: number;
    maxScore: number;
    percent: number;
  }>;
  grandTotal: number;
  maxTotal: number;
  toxicLevelPercent: number;
  toxicLevelLabel: string;
  completedAt: string;
  scores?: Record<string, Record<string, number>>;
  answerDetails?: Array<{
    categoryId: string;
    name: string;
    questions: Array<{
      questionId: string;
      text: string;
      score: number;
      scoreLabel: string;
    }>;
  }>;
};

export type InvoiceSummary = {
  id: string;
  invoiceNumber: string;
  amount: number;
  description: string;
  status: string;
  issuedAt: string;
  dueAt: string | null;
  patientPaidAt: string | null;
  paidAt: string | null;
  autoGenerated: boolean;
};

export type DietPlanFood = {
  name: string;
  benefit: string;
  icon: string;
};

export type DietPlanContent = {
  title: string;
  summary: string;
  eat: DietPlanFood[];
  avoid: string[];
  hydration: string[];
  dailyTips: string[];
  doctorNotes?: string;
};

export type DietPlanPayload = {
  id: string;
  assessmentId: string;
  customizedAt: string | null;
  updatedAt: string;
  plan: DietPlanContent;
  assessment: {
    id: string;
    toxicLevelPercent: number;
    toxicLevelLabel: string;
    packageNumber: number;
    completedAt: string;
  };
};

export type DoctorMessage = {
  id: string;
  senderRole: "patient" | "doctor";
  body: string;
  assessmentId: string | null;
  createdAt: string;
};

export type InvoiceDetail = InvoiceSummary & {
  items: Array<{ label: string; amount: number }>;
  session?: {
    scheduledAt: string;
    durationMins: number;
    status: string;
  } | null;
};

export type ProductOrderItem = {
  productId: string;
  name: string;
  categoryId: string;
  categoryName: string;
  categoryPercent: number;
  rank: number;
  price: number;
  quantity: number;
};

export type ProductOrder = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  assessmentId: string | null;
  createdAt: string;
  items: ProductOrderItem[];
};

export type ProductsSummary = {
  assessmentId: string | null;
  assessmentDate: string | null;
  recommendations: Array<{
    rank: number;
    categoryId: string;
    categoryName: string;
    categoryPercent: number;
    product: {
      id: string;
      categoryId: string;
      categoryName: string;
      name: string;
      description: string;
      benefit: string;
      price: number;
      imageUrl: string;
    };
  }>;
  pendingRecommendations: ProductsSummary["recommendations"];
  orders: ProductOrder[];
  purchasedProductIds: string[];
};

