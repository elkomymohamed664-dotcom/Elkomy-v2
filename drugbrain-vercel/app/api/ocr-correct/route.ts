import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { text, type, patient } = await req.json();
    if (!text?.trim()) return NextResponse.json({ error: "ناقص text" }, { status: 400 });
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "GROQ_API_KEY مش موجود" }, { status: 500 });

    const p = patient ?? { gender: "ذكر", age: 30, weight: 70, conditions: [] };
    const isLab = type === "lab";

    const prompt = isLab
      ? `أنت أخصائي تحاليل. هذا نص OCR بايظ من تقرير تحاليل:

"""
${text.slice(0, 3500)}
"""

صحّح الأرقام والأسماء وتوقع التحاليل الناقصة. رجّع JSON فقط:
{
  "correctedText": "النص المصحح بصيغة 'التحليل: القيمة الوحدة (الطبيعي: ...)' لكل تحليل",
  "extractedLabs": [
    {"test": "الاسم الإنجليزي", "value": "القيمة", "unit": "الوحدة", "reference": "الطبيعي", "flag": "مرتفع/منخفض/طبيعي"}
  ],
  "warnings": []
}`
      : `أنت خبير روشتات خطها وحش. هذا نص OCR بايظ:

"""
${text.slice(0, 3500)}
"""

صحّح وتوقع الأدوية. رجّع JSON فقط:
{
  "correctedText": "النص المصحح",
  "predictedDrugs": [
    {"name": "الاسم العلمي", "confidence": "عالي/متوسط/منخفض", "dose": "الجرعة", "reason": "ليه"}
  ],
  "warnings": []
}`;

    const result = await askGroq(p, prompt, { isTable: false });
    let parsed: any = null;
    try {
      const m = result.text.match(/\{[\s\S]*\}/);
      if (m) parsed = JSON.parse(m[0]);
    } catch {}
    return NextResponse.json({ raw: result.text, warning: result.warning, parsed, model: result.model });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
