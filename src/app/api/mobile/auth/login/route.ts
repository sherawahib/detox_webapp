import { NextResponse } from "next/server";
import {
  createPatientSessionToken,
  requirePatient,
  verifyPatientCredentials,
} from "@/lib/patient-auth";

export async function POST(request: Request) {
  try {
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const patient = await verifyPatientCredentials(email, password);
    if (!patient) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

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
    console.error("Patient login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const patient = await requirePatient(request);
  if (!patient) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, patient });
}
