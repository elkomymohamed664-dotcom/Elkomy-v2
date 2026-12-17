import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 35;

export async function POST(req: NextRequest) {
  try {
    const { text, type, patient } = await req.json();
    if (!text?.trim()) return NextResponse.json({ error: "ناقص text" }, { status: 400 });
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "GROQ_API_KEY مش موجود" }, { status: 500 });

    const p = patient ?? { gender: "ذكر", age: 30, weight: 70, conditions: [] };
    const isLab = type === "lab";

    const prompt = isLab
      ? `أنت أخصائي تحاليل مخبرية خبير OCR. هذا نص مستخرج من تقرير تحاليل (قد يكون فيه أخطاء OCR):

"""
${text.slice(0, 4000)}
"""

مهمتك: صحح الأخطاء بدقة عالية، خاصة الأرقام والوحدات.

قواعد:
- الأرقام: تأكد أن 12.5 لا تصبح 125، و 8.5 لا تصبح 85. الفاصلة العشرية مهمة جداً.
- حوّل الأرقام العربية ٠١٢٣٤٥٦٧٨٩ إلى 0123456789
- أسماء التحاليل: صحح مثل Hemoglobin/HGB/Hb, WBC, RBC, Platelets, Creatinine, Urea, ALT, AST, Glucose, HbA1c
- الوحدات: g/dL, mg/dL, x10^3/µL, mmol/L, U/L, %

أرجع JSON فقط:
{
  "correctedText": "النص المصحح منسق: 'التحليل: القيمة الوحدة (الطبيعي: X-Y) [الحالة]' لكل سطر",
  "extractedLabs": [
    {"test": "Hemoglobin", "arabicName": "هيموجلوبين", "value": "10.2", "unit": "g/dL", "reference": "12.0-16.0", "flag": "منخفض", "confidence": "عالي"}
  ],
  "summary": "ملخص: X تحليل، Y غير طبيعي",
  "confidence": "عالي/متوسط/منخفض",
  "warnings": ["ملاحظات"]
}

flag يكون: طبيعي/مرتفع/منخفض/حرج (حرج فقط لو القيمة خطيرة جداً)`
      : `أنت صيدلي مصري خبير - مهمتك تصحيح نص OCR فقط، ممنوع الاختراع.

النص المستخرج (قد يكون مشوه جداً):
"""
${text.slice(0, 3500)}
"""

قواعد صارمة - ممنوع الهلوسة:
- انسخ ما تقرأه حرفياً فقط. لا تخترع دواء غير مكتوب.
- لو النص "NERA" أو "Vonage" أو شظايا قصيرة <4 حروف → ارجع مصفوفة فارغة predictedDrugs: [] و warning: "الصورة غير واضحة - حاول صورة أوضح بدون قص الحواف"
- لا تخترع Augmentin/Zithromax/Flagyl/Panadol/Brufen إلا لو قرأت "Augmen" "Zithro" "Flagyl" حرفياً.
- لو النص فعلاً يحتوي Vonaspire/Constipride/Spasmodigestin صححها فقط لهذه الأسماء.
- لكل دواء اذكر fragment = الحروف الحرفية التي قرأتها (نسخ 100%).

رجّع JSON فقط:
{
  "correctedText": "النص المصحح حرفياً",
  "predictedDrugs": [],
  "confidence": "منخفض",
  "warnings": ["الصورة غير واضحة إن لزم"]
}`;

    const result = await askGroq(p, prompt, { isTable: false });
    let parsed: any = null;
    try {
      const m = result.text.match(/\{[\s\S]*\}/);
      if (m) {
        let cleaned = m[0].replace(/,\s*([}\]])/g, "$1");
        parsed = JSON.parse(cleaned);
      }
    } catch {}
    return NextResponse.json({ raw: result.text, warning: result.warning, parsed, model: result.model });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
