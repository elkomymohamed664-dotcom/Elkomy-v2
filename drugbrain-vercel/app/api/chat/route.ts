import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, query } = body;
    if (!query || !patient) {
      return NextResponse.json({ error: "ناقص query أو patient" }, { status: 400 });
    }
    const result = await askGroq(patient, query, { isTable: false });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
