import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, drugs } = body;
    if (!drugs || !patient) {
      return NextResponse.json({ error: "ناقص drugs أو patient" }, { status: 400 });
    }
    const result = await askGroq(
      patient,
      `هل فيه تعارض أو تفاعل خطير بين الأدوية دي؟ ${drugs}`,
      { isTable: true }
    );
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
