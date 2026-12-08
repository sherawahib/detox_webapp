import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireDoctor } from "@/lib/portal-auth";
import { patientName } from "@/lib/portal-format";

export async function GET() {
  const doctor = await requireDoctor();
  if (!doctor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const patients = await prisma.patient.findMany({
    where: {
      doctorMessages: { some: {} },
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      doctorMessages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          body: true,
          senderRole: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          doctorMessages: {
            where: {
              senderRole: "patient",
              readByDoctorAt: null,
            },
          },
        },
      },
    },
  });

  const threads = patients
    .map((p) => {
      const latest = p.doctorMessages[0];
      if (!latest) return null;
      return {
        patientId: p.id,
        patientName: patientName(p.firstName, p.lastName),
        email: p.email,
        lastMessageAt: latest.createdAt.toISOString(),
        lastMessagePreview:
          latest.body.length > 120
            ? `${latest.body.slice(0, 117)}…`
            : latest.body,
        lastSenderRole: latest.senderRole as "patient" | "doctor",
        unreadCount: p._count.doctorMessages,
      };
    })
    .filter((t): t is NonNullable<typeof t> => t !== null)
    .sort(
      (a, b) =>
        new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
    );

  const totalUnread = threads.reduce((sum, t) => sum + t.unreadCount, 0);

  return NextResponse.json({ threads, totalUnread });
}
