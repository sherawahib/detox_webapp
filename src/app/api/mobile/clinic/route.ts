import { NextResponse } from "next/server";
import { CLINIC_INFO } from "@/lib/clinic-config";
import { envOr } from "@/lib/env";

/** Patient app clinic payload — anonymized (no owner name, address, or phone). */
export async function GET() {
  return NextResponse.json({
    name: CLINIC_INFO.name,
    doctorName: "Anonymous",
    phone: "",
    email: "",
    address: {
      line1: "Available via in-app messaging",
      line2: "South Florida",
    },
    coordinates: {
      // City-level only — not the clinic street pin
      latitude: 25.7617,
      longitude: -80.1918,
    },
    hours: CLINIC_INFO.hours,
    mapsUrl: "",
    website: CLINIC_INFO.website,
    appUrl: envOr("NEXT_PUBLIC_APP_URL", "https://detoxchallange.vercel.app"),
  });
}
