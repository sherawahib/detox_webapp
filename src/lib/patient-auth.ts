import { createRemoteJWKSet, SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
const APPLE_JWKS = createRemoteJWKSet(
  new URL("https://appleid.apple.com/auth/keys"),
);

export type SocialProvider = "google" | "apple";

export type SocialProfile = {
  sub: string;
  email?: string;
  firstName?: string;
  lastName?: string;
};

const SESSION_DAYS = 30;

function getSecret() {
  const secret =
    env("PATIENT_SESSION_SECRET") ?? env("PORTAL_SESSION_SECRET");
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("PATIENT_SESSION_SECRET or PORTAL_SESSION_SECRET required");
  }
  return new TextEncoder().encode(secret ?? "dev-patient-secret-change-me");
}

export async function createPatientSessionToken(patientId: string) {
  return new SignJWT({ patientId, type: "patient" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());
}

export async function verifyPatientToken(token: string) {
  const { payload } = await jwtVerify(token, getSecret());
  if (payload.type !== "patient" || typeof payload.patientId !== "string") {
    return null;
  }
  return payload.patientId;
}

export function getBearerToken(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  return auth.slice(7).trim() || null;
}

export async function requirePatient(request: Request) {
  const token = getBearerToken(request);
  if (!token) return null;

  const patientId = await verifyPatientToken(token);
  if (!patientId) return null;

  return prisma.patient.findUnique({
    where: { id: patientId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      dateOfBirth: true,
      createdAt: true,
    },
  });
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPatientCredentials(email: string, password: string) {
  const patient = await prisma.patient.findUnique({
    where: { email: email.toLowerCase().trim() },
  });
  if (!patient?.passwordHash) return null;

  const valid = await bcrypt.compare(password, patient.passwordHash);
  if (!valid) return null;

  return patient;
}

function googleAudiences() {
  return [
    env("GOOGLE_WEB_CLIENT_ID"),
    env("GOOGLE_IOS_CLIENT_ID"),
    env("GOOGLE_ANDROID_CLIENT_ID"),
    env("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID"),
    env("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID"),
    env("EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID"),
  ].filter(Boolean) as string[];
}

export async function verifyGoogleIdToken(idToken: string): Promise<SocialProfile> {
  const audiences = googleAudiences();
  if (audiences.length === 0 && process.env.NODE_ENV === "production") {
    throw new Error("Google sign-in is not configured on the server");
  }

  const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    ...(audiences.length > 0 ? { audience: audiences } : {}),
  });

  if (typeof payload.sub !== "string") {
    throw new Error("Invalid Google token");
  }

  if (payload.email_verified === false) {
    throw new Error("Google email is not verified");
  }

  return {
    sub: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    firstName:
      typeof payload.given_name === "string" ? payload.given_name : undefined,
    lastName:
      typeof payload.family_name === "string" ? payload.family_name : undefined,
  };
}

export async function verifyAppleIdToken(idToken: string): Promise<SocialProfile> {
  const audience = env("APPLE_CLIENT_ID") ?? "com.acuactiv.app";

  const { payload } = await jwtVerify(idToken, APPLE_JWKS, {
    issuer: "https://appleid.apple.com",
    audience,
  });

  if (typeof payload.sub !== "string") {
    throw new Error("Invalid Apple token");
  }

  return {
    sub: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    firstName: undefined,
    lastName: undefined,
  };
}

export async function findOrCreateSocialPatient(
  provider: SocialProvider,
  profile: SocialProfile,
  name?: { firstName?: string; lastName?: string },
) {
  const idField = provider === "google" ? "googleId" : "appleId";
  const firstName = name?.firstName?.trim() || profile.firstName?.trim() || "Patient";
  const lastName = name?.lastName?.trim() || profile.lastName?.trim() || "";

  const byProvider = await prisma.patient.findFirst({
    where: { [idField]: profile.sub },
  });
  if (byProvider) return byProvider;

  if (profile.email) {
    const email = profile.email.toLowerCase().trim();
    const byEmail = await prisma.patient.findUnique({ where: { email } });
    if (byEmail) {
      const otherField = provider === "google" ? "appleId" : "googleId";
      if (byEmail[otherField] && byEmail[otherField] !== profile.sub) {
        throw new Error(
          "This email is linked to a different sign-in method. Use your original provider or email sign-in.",
        );
      }
      return prisma.patient.update({
        where: { id: byEmail.id },
        data: {
          [idField]: profile.sub,
          firstName: byEmail.firstName || firstName,
          lastName: byEmail.lastName || lastName,
        },
      });
    }
  }

  if (!profile.email) {
    throw new Error(
      "Email is required to create an account. Allow email sharing with Apple or use Google sign-in.",
    );
  }

  return prisma.patient.create({
    data: {
      firstName,
      lastName,
      email: profile.email.toLowerCase().trim(),
      [idField]: profile.sub,
    },
  });
}
