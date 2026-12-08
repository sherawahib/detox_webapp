import type { DoctorMessage } from "@/generated/prisma/client";

export const MAX_MESSAGE_LENGTH = 2000;

export type MessageDto = {
  id: string;
  senderRole: "patient" | "doctor";
  body: string;
  assessmentId: string | null;
  createdAt: string;
};

export function serializeDoctorMessage(message: DoctorMessage): MessageDto {
  return {
    id: message.id,
    senderRole: message.senderRole as "patient" | "doctor",
    body: message.body,
    assessmentId: message.assessmentId,
    createdAt: message.createdAt.toISOString(),
  };
}

export function validateMessageBody(body: unknown): string | null {
  if (typeof body !== "string") return "Message is required";
  const trimmed = body.trim();
  if (!trimmed) return "Message cannot be empty";
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return `Message must be under ${MAX_MESSAGE_LENGTH} characters`;
  }
  return null;
}
