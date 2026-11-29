import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, text } = body;
    if (!text || !patient) {
      return NextResponse.json({ error: "ناقص text أو patient" }, { status: 400 });
    }
    const result = await askGroq(
      patient,
      `حلل التحليل ده واشرح النتائج: ${text}`,
      { isTable: false }
    );
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
