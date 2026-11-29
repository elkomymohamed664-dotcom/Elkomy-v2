import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const started = Date.now();
  try {
    const body = await req.json();
    const { patient, query } = body;
    if (!query || !patient) {
      return NextResponse.json({ error: "ناقص query أو patient", hint: "ابعت patient + query" }, { status: 400 });
    }
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "GROQ_API_KEY مش موجود على السيرفر — راجع Vercel → Settings → Environment Variables", hint: "أضف GROQ_API_KEY واعمل Redeploy" }, { status: 500 });
    }
    const result = await askGroq(patient, query, { isTable: false });
    return NextResponse.json({ ...result, _ms: Date.now() - started });
  } catch (e: any) {
    console.error("[chat] error:", e);
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي", stack: process.env.NODE_ENV !== "production" ? e?.stack?.slice(0, 1000) : undefined }, { status: 500 });
  }
}
