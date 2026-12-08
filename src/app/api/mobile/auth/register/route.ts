import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createPatientSessionToken,
  hashPassword,
} from "@/lib/patient-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
      phone?: string;
      dateOfBirth?: string;
    };

    const firstName = body.firstName?.trim();
    const lastName = body.lastName?.trim();
    const email = body.email?.toLowerCase().trim();
    const password = body.password;

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { error: "First name, last name, email, and password are required" },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);
    const existing = await prisma.patient.findUnique({ where: { email } });

    let patient;
    if (existing) {
      if (existing.passwordHash) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 409 },
        );
      }
      patient = await prisma.patient.update({
        where: { id: existing.id },
        data: {
          firstName,
          lastName,
          phone: body.phone?.trim() || existing.phone,
          dateOfBirth: body.dateOfBirth || existing.dateOfBirth,
          passwordHash,
        },
      });
    } else {
      patient = await prisma.patient.create({
        data: {
          firstName,
          lastName,
          email,
          phone: body.phone?.trim() || null,
          dateOfBirth: body.dateOfBirth || null,
          passwordHash,
        },
      });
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
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
