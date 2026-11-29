import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 30;

// يصلّح نص OCR البايظ ويتوقع أسماء الأدوية حتى لو الخط وحش
export async function POST(req: NextRequest) {
  try {
    const { text, patient } = await req.json();
    if (!text?.trim()) return NextResponse.json({ error: "ناقص text" }, { status: 400 });
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "GROQ_API_KEY مش موجود" }, { status: 500 });

    // Use a dummy patient if not provided (for OCR correction only)
    const p = patient ?? { gender: "ذكر", age: 30, weight: 70, conditions: [] };

    const prompt = `أنت خبير قراءة روشتات خطها وحش جداً. هذا نص OCR بايظ من روشتة:

"""
${text.slice(0, 3500)}
"""

المهمة:
1) صحّح الأخطاء الإملائية الناتجة عن OCR
2) توقّع أسماء الأدوية حتى لو النص مش واضح (استخدم خبرتك الصيدلية + السياق)
3) لو فيه جرعات أو تكرار باين صحّحه
4) رجّع النتيجة كـ JSON فقط بهذا الشكل (بدون أي كلام خارج JSON):

{
  "correctedText": "النص المصحح كامل بالعربي/الإنجليزي كما يجب أن يظهر في الروشتة",
  "predictedDrugs": [
    {"name": "الاسم العلمي", "confidence": "عالي/متوسط/منخفض", "dose": "الجرعة إن وجدت", "reason": "ليه توقعت ده"}
  ],
  "warnings": ["أي تنبيه لو الخط غير مقروء تماماً"]
}

مهم: حتى لو النص بايظ خالص، حاول تتوقع على الأقل دواء واحد منطقي.`;

    const result = await askGroq(p, prompt, { isTable: false });
    // Try to extract JSON from result
    let parsed: any = null;
    try {
      const jsonMatch = result.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
    } catch {}

    return NextResponse.json({
      raw: result.text,
      warning: result.warning,
      parsed,
      model: result.model,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
