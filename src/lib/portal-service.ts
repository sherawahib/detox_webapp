import type { ChallengeResults } from "@/lib/types";
import { prisma } from "@/lib/db";
import { ensureDietPlanForAssessment } from "@/lib/diet-plan-service";
import { getRecommendedPackage } from "@/lib/packages";
import {
  createPackageSessionsForAssessment,
  getSessionScheduleConfig,
  resetSessionAutomationOnReschedule,
} from "@/lib/session-scheduling";
import { formatSessionWhenEastern, getEasternCompactDate } from "@/lib/timezone";

export { resetSessionAutomationOnReschedule };

export async function saveAssessmentFromResults(
  results: ChallengeResults,
  options?: { patientId?: string; skipSideEffects?: boolean },
) {
  const pkg = getRecommendedPackage(results.grandTotal);
  const submissionId =
    results.submissionId ??
    `${results.personal.email.toLowerCase().trim()}:${results.completedAt}`;

  const existing = await prisma.assessment.findUnique({
    where: { submissionId },
    include: { patient: true },
  });
  if (existing) {
    await ensureDietPlanForAssessment(
      existing.id,
      existing.patientId,
      existing.resultsJson,
    );
    return {
      patient: existing.patient,
      assessment: existing,
      sessions: { created: 0, skipped: true },
      isDuplicate: true as const,
    };
  }

  let patient;
  let storedResults = results;

  if (options?.patientId) {
    patient = await prisma.patient.findUnique({
      where: { id: options.patientId },
    });
    if (!patient) {
      throw new Error("Patient not found");
    }
    storedResults = {
      ...results,
      personal: {
        ...results.personal,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        phone: patient.phone ?? results.personal.phone,
        dateOfBirth: patient.dateOfBirth ?? results.personal.dateOfBirth,
      },
    };
  } else {
    const { personal } = results;
    patient = await prisma.patient.upsert({
      where: { email: personal.email.toLowerCase().trim() },
      create: {
        firstName: personal.firstName,
        lastName: personal.lastName,
        email: personal.email.toLowerCase().trim(),
        phone: personal.phone || null,
        dateOfBirth: personal.dateOfBirth || null,
      },
      update: {
        firstName: personal.firstName,
        lastName: personal.lastName,
        phone: personal.phone || null,
        dateOfBirth: personal.dateOfBirth || null,
      },
    });
  }

  const assessment = await prisma.assessment.create({
    data: {
      patientId: patient.id,
      submissionId,
      grandTotal: storedResults.grandTotal,
      maxTotal: storedResults.maxTotal,
      toxicLevelPercent: storedResults.toxicLevelPercent,
      toxicLevelLabel: storedResults.toxicLevelLabel,
      packageNumber: pkg.package,
      packageSessions: pkg.sessions,
      resultsJson: JSON.stringify(storedResults),
      completedAt: new Date(storedResults.completedAt),
    },
  });

  if (options?.skipSideEffects) {
    return { patient, assessment, sessions: { created: 0, skipped: true }, isDuplicate: false as const };
  }

  const sessions = await createPackageSessionsForAssessment(
    patient.id,
    assessment.id,
    pkg.package,
    pkg.sessions,
    new Date(storedResults.completedAt),
  );

  await ensureDietPlanForAssessment(
    assessment.id,
    patient.id,
    assessment.resultsJson,
  );

  return { patient, assessment, sessions, isDuplicate: false as const };
}

/** Sessions + diet plan — run after mobile submit returns to avoid timeouts. */
export async function runAssessmentSideEffects(
  assessmentId: string,
  patientId: string,
  packageNumber: number,
  sessionCount: number,
  completedAt: Date,
  resultsJson: string,
) {
  await createPackageSessionsForAssessment(
    patientId,
    assessmentId,
    packageNumber,
    sessionCount,
    completedAt,
  );
  await ensureDietPlanForAssessment(assessmentId, patientId, resultsJson);
}

export async function markChallengeEmailsSent(assessmentId: string) {
  const now = new Date();
  return prisma.assessment.update({
    where: { id: assessmentId },
    data: {
      thankYouEmailSentAt: now,
      doctorEmailSentAt: now,
    },
  });
}

export async function generateSessionsForAssessment(
  assessmentId: string,
  durationMins?: number,
) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
  });
  if (!assessment) return null;

  return createPackageSessionsForAssessment(
    assessment.patientId,
    assessment.id,
    assessment.packageNumber,
    assessment.packageSessions,
    assessment.completedAt,
    durationMins,
  );
}

export async function generateInvoiceNumber() {
  const prefix = `INV-${getEasternCompactDate()}`;
  const count = await prisma.invoice.count({
    where: { invoiceNumber: { startsWith: prefix } },
  });
  return `${prefix}-${String(count + 1).padStart(3, "0")}`;
}

export async function processSessionAutomation() {
  const now = new Date();
  const reminderFrom = new Date(now.getTime() + 23 * 60 * 60 * 1000);
  const reminderTo = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  const reminder1hFrom = new Date(now.getTime() + 55 * 60 * 1000);
  const reminder1hTo = new Date(now.getTime() + 65 * 60 * 1000);
  const invoiceFrom = new Date(now.getTime() + 11 * 60 * 60 * 1000);
  const invoiceTo = new Date(now.getTime() + 13 * 60 * 60 * 1000);

  const doctor = await prisma.doctor.findFirst();
  const {
    sendEmail,
    getDoctorNotificationEmail,
    buildSessionReminderEmail,
    buildDoctorSessionReminderEmail,
    buildSessionInvoiceEmail,
  } = await import("@/lib/email");
  const doctorEmail = doctor?.email ?? getDoctorNotificationEmail();

  const reminderSessions = await prisma.session.findMany({
    where: {
      status: "scheduled",
      scheduledAt: { gte: reminderFrom, lte: reminderTo },
    },
    include: {
      patient: { include: { pushTokens: { select: { token: true } } } },
    },
  });

  let patientReminders = 0;
  let doctorReminders = 0;

  for (const session of reminderSessions) {
    const name = `${session.patient.firstName} ${session.patient.lastName}`;

    if (!session.patientReminderSentAt) {
      const { subject, html, text } = buildSessionReminderEmail(
        name,
        session.scheduledAt,
        doctor?.clinicName ?? "Health Challenge Test",
      );
      await sendEmail({
        to: session.patient.email,
        subject,
        html,
        text,
      });

      const pushTokens = session.patient.pushTokens.map((t) => t.token);
      if (pushTokens.length > 0) {
        const { sendExpoPush } = await import("@/lib/push-notifications");
        const when = formatSessionWhenEastern(session.scheduledAt);
        await sendExpoPush(pushTokens, {
          title: "Session reminder — Health Challenge Test",
          body: `Your detox session is tomorrow: ${when}`,
          data: { type: "session_reminder", sessionId: session.id },
        });
      }

      await prisma.session.update({
        where: { id: session.id },
        data: { patientReminderSentAt: new Date() },
      });
      patientReminders++;
    }

    if (!session.doctorReminderSentAt && doctorEmail) {
      const { subject, html, text } = buildDoctorSessionReminderEmail(
        name,
        session.scheduledAt,
        session.sessionIndex,
      );
      await sendEmail({
        to: doctorEmail,
        subject,
        html,
        text,
      });
      await prisma.session.update({
        where: { id: session.id },
        data: { doctorReminderSentAt: new Date() },
      });
      doctorReminders++;
    }
  }

  const reminder1hSessions = await prisma.session.findMany({
    where: {
      status: "scheduled",
      scheduledAt: { gte: reminder1hFrom, lte: reminder1hTo },
      patientReminder1hSentAt: null,
    },
    include: {
      patient: { include: { pushTokens: { select: { token: true } } } },
    },
  });

  let patientReminders1h = 0;

  for (const session of reminder1hSessions) {
    const pushTokens = session.patient.pushTokens.map((t) => t.token);
    if (pushTokens.length > 0) {
      const { sendExpoPush } = await import("@/lib/push-notifications");
      const when = formatSessionWhenEastern(session.scheduledAt);
      await sendExpoPush(pushTokens, {
        title: "Session in 1 hour — Health Challenge Test",
        body: `Detox therapy starts at ${when}. See you soon!`,
        data: { type: "session_reminder", sessionId: session.id, offset: "1h" },
      });
    }

    await prisma.session.update({
      where: { id: session.id },
      data: { patientReminder1hSentAt: new Date() },
    });
    patientReminders1h++;
  }

  const invoiceSessions = await prisma.session.findMany({
    where: {
      status: "scheduled",
      scheduledAt: { gte: invoiceFrom, lte: invoiceTo },
    },
    include: {
      patient: true,
      invoice: true,
    },
  });

  const config = getSessionScheduleConfig();
  let invoicesCreated = 0;
  let invoicesSent = 0;

  for (const session of invoiceSessions) {
    let invoice = session.invoice;

    if (!invoice) {
      const patientName = `${session.patient.firstName} ${session.patient.lastName}`;
      const sessionLabel = session.sessionIndex
        ? `Session ${session.sessionIndex}`
        : "Detox session";
      const when = formatSessionWhenEastern(session.scheduledAt);

      invoice = await prisma.invoice.create({
        data: {
          patientId: session.patientId,
          sessionId: session.id,
          invoiceNumber: await generateInvoiceNumber(),
          amount: config.sessionPrice,
          description: `Health Challenge Test ${sessionLabel} — ${when}`,
          autoGenerated: true,
          dueAt: session.scheduledAt,
          itemsJson: JSON.stringify([
            {
              label: `Detox treatment — ${sessionLabel}`,
              amount: config.sessionPrice,
            },
          ]),
        },
      });
      invoicesCreated++;
    }

    if (!invoice.emailSentAt) {
      const patientName = `${session.patient.firstName} ${session.patient.lastName}`;
      const sessionLabel = session.sessionIndex
        ? `Session ${session.sessionIndex}`
        : "Detox session";
      const { subject, html, text } = buildSessionInvoiceEmail(
        patientName,
        invoice.invoiceNumber,
        invoice.amount,
        session.scheduledAt,
        doctor?.clinicName ?? "Health Challenge Test",
        { sessionLabel, description: invoice.description },
      );
      await sendEmail({
        to: session.patient.email,
        subject,
        html,
        text,
      });
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { emailSentAt: new Date() },
      });
      invoicesSent++;
    }
  }

  return {
    patientReminders,
    patientReminders1h,
    doctorReminders,
    invoicesCreated,
    invoicesSent,
    checkedReminders: reminderSessions.length,
    checkedReminders1h: reminder1hSessions.length,
    checkedInvoices: invoiceSessions.length,
  };
}

/** @deprecated Use processSessionAutomation */
export async function processSessionReminders() {
  const result = await processSessionAutomation();
  return {
    sent: result.patientReminders,
    checked: result.checkedReminders,
  };
}
