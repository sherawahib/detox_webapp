import { NextResponse } from "next/server";
import type { ChallengeResults } from "@/lib/types";
import {
  markChallengeEmailsSent,
  saveAssessmentFromResults,
} from "@/lib/portal-service";
import {
  buildChallengeThankYouEmail,
  buildDoctorNewAssessmentEmail,
} from "@/lib/email-templates";
import { getDoctorNotificationEmail, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { requirePatient } from "@/lib/patient-auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const results = (await request.json()) as ChallengeResults;

    let saved;
    try {
      saved = await saveAssessmentFromResults(results);
    } catch (dbError) {
      console.error("Database save error:", dbError);
      return NextResponse.json(
        { success: false, message: "Failed to save assessment" },
        { status: 500 },
      );
    }

    const assessment = saved.assessment;
    const needsPatientEmail = assessment.thankYouEmailSentAt == null;
    const needsDoctorEmail = assessment.doctorEmailSentAt == null;

    const emailStatus = {
      duplicate: saved.isDuplicate,
      patient: {
        sent: false,
        skipped: !needsPatientEmail,
        error: null as string | null,
      },
      doctor: {
        sent: false,
        skipped: !needsDoctorEmail,
        error: null as string | null,
      },
    };

    let patientOk = !needsPatientEmail;
    let doctorOk = !needsDoctorEmail;

    if (needsPatientEmail) {
      try {
        const thankYou = buildChallengeThankYouEmail(results);
        const patientResult = await sendEmail({
          to: results.personal.email,
          subject: thankYou.subject,
          html: thankYou.html,
          text: thankYou.text,
        });
        if (patientResult.dev) {
          emailStatus.patient.error = "SMTP not configured (dev mode)";
        } else {
          emailStatus.patient.sent = true;
          patientOk = true;
          await prisma.assessment.update({
            where: { id: assessment.id },
            data: { thankYouEmailSentAt: new Date() },
          });
        }
      } catch (error) {
        emailStatus.patient.error =
          error instanceof Error ? error.message : String(error);
        console.error("Patient thank-you email error:", error);
      }
    }

    if (needsDoctorEmail) {
      try {
        const doctorEmail = getDoctorNotificationEmail();
        const doctorNotice = buildDoctorNewAssessmentEmail(results);
        const doctorResult = await sendEmail({
          to: doctorEmail,
          subject: doctorNotice.subject,
          html: doctorNotice.html,
          text: doctorNotice.text,
        });
        if (doctorResult.dev) {
          emailStatus.doctor.error = "SMTP not configured (dev mode)";
        } else {
          emailStatus.doctor.sent = true;
          doctorOk = true;
          await prisma.assessment.update({
            where: { id: assessment.id },
            data: { doctorEmailSentAt: new Date() },
          });
        }
      } catch (error) {
        emailStatus.doctor.error =
          error instanceof Error ? error.message : String(error);
        console.error("Doctor notification email error:", error);
      }
    }

    if (patientOk && doctorOk) {
      await markChallengeEmailsSent(assessment.id);
    }

    const hasFailure =
      (needsPatientEmail && !emailStatus.patient.sent && emailStatus.patient.error) ||
      (needsDoctorEmail && !emailStatus.doctor.sent && emailStatus.doctor.error);

    const webhookUrl = env("DETOX_EMAIL_WEBHOOK");
    if (webhookUrl && !saved.isDuplicate) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personal: results.personal,
          grandTotal: results.grandTotal,
          toxicLevelPercent: results.toxicLevelPercent,
          toxicLevelLabel: results.toxicLevelLabel,
          categories: results.categories,
          completedAt: results.completedAt,
        }),
      });
    }

    return NextResponse.json(
      {
        success: true,
        duplicate: saved.isDuplicate,
        emails: emailStatus,
        ...(hasFailure
          ? { warning: "Assessment saved but one or more emails failed to send" }
          : {}),
      },
      { status: hasFailure ? 207 : 200 },
    );
  } catch (error) {
    console.error("Submit error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit" },
      { status: 500 },
    );
  }
}
