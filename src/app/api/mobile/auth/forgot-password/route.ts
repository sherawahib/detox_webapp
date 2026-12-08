import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { envOr } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const { email } = (await request.json()) as { email?: string };
    const normalized = email?.toLowerCase().trim();

    if (!normalized) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const patient = await prisma.patient.findUnique({
      where: { email: normalized },
    });

    // Always return success to prevent email enumeration
    if (!patient?.passwordHash) {
      return NextResponse.json({
        ok: true,
        message: "If an account exists, a reset link has been sent.",
      });
    }

    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.patient.update({
      where: { id: patient.id },
      data: {
        passwordResetToken: token,
        passwordResetExpires: expires,
      },
    });

    const appUrl = envOr("NEXT_PUBLIC_APP_URL", "https://detoxchallange.vercel.app");
    const resetUrl = `${appUrl}/mobile-reset?token=${token}`;

    await sendEmail({
      to: normalized,
      subject: "Reset your Health Challenge Test password",
      html: `
        <p>Hi ${patient.firstName},</p>
        <p>Use this code in the Health Challenge Test mobile app to reset your password:</p>
        <p style="font-size:24px;font-weight:bold;letter-spacing:4px;">${token.slice(0, 8).toUpperCase()}</p>
        <p>Or open: <a href="${resetUrl}">${resetUrl}</a></p>
        <p>This link expires in 1 hour.</p>
        <p>— Health Challenge Test</p>
      `,
      text: `Reset code: ${token.slice(0, 8).toUpperCase()}. Expires in 1 hour.`,
    });

    return NextResponse.json({
      ok: true,
      message: "If an account exists, a reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
