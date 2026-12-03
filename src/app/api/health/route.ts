import { NextResponse } from "next/server";
import { BACKEND_DRIVER } from "@/core/config/backend";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "howabazar-web",
    driver: BACKEND_DRIVER,
    ts: Date.now(),
  });
}