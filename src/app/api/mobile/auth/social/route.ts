import { NextResponse } from "next/server";
import {
  createPatientSessionToken,
  findOrCreateSocialPatient,
  verifyAppleIdToken,
  verifyGoogleIdToken,
  type SocialProvider,
} from "@/lib/patient-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      provider?: SocialProvider;
      idToken?: string;
      firstName?: string;
      lastName?: string;
    };

    const provider = body.provider;
    const idToken = body.idToken?.trim();

    if (!provider || !idToken) {
      return NextResponse.json(
        { error: "Provider and idToken are required" },
        { status: 400 },
      );
    }

    if (provider !== "google" && provider !== "apple") {
      return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
    }

    const profile =
      provider === "google"
        ? await verifyGoogleIdToken(idToken)
        : await verifyAppleIdToken(idToken);

    const patient = await findOrCreateSocialPatient(provider, profile, {
      firstName: body.firstName,
      lastName: body.lastName,
    });

    const token = await createPatientSessionToken(patient.id);

    return NextResponse.json({
      ok: true,
      token,
      patient: {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        phone: patient.phone,
      },
    });
  } catch (error) {
    console.error("Social auth error:", error);
    const message =
      error instanceof Error ? error.message : "Social sign-in failed";
    const status = message.includes("not configured") ? 503 : 401;
    return NextResponse.json({ error: message }, { status });
  }
}
