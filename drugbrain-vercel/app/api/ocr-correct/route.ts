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
      : `أنت صيدلي مصري خبير في روشتات خطها وحش. هذا نص OCR مستخرج من روشتة (فيه أخطاء كتير لكن المستخدم يريدك تحاول تخمّن حتى لو الخط وحش):

"""
${text.slice(0, 3500)}
"""

مهمتك: حتى لو النص مشوه، حاول تقرّب وتخمّن بالحروف اللي عرفت تقراها.

قواعد:
- لا تضع "غير واضح" كاسم دواء - ضع تخمينك الأقرب مع confidence منخفض.
- لا تضع شظايا OCR مثل "CANA, Gunny, basso dp, Vai gap, IMA" كأدوية - تجاهلها وخمّن الاسم الحقيقي من الحروف القريبة.
- استخدم قائمة الأدوية المصرية الشائعة: Augmentin, Curam, Hibiotic, Flumox, Klacid, Zithromax, Panadol, Brufen, Cataflam, Voltaren, Antinal, Flagyl, Motilium, Controloc, Alphintern, Decadron, Congestal, etc.
- حتى لو النص مشوه، حاول تستنتج 1-3 أدوية محتملة بثقة منخفضة بدلاً من ترك المصفوفة فارغة.
- لكل دواء اذكر fragment = الحروف/الشظية التي قرأتها فعلاً قبل التخمين (مثل "Au...tin" أو "Bru...").
- اذكر في reason: قرأت [fragment] فخمنت [name] لأن...

رجّع JSON فقط:
{
  "correctedText": "النص بعد محاولة التصحيح لتخمينات حقيقية",
  "predictedDrugs": [
    {"name": "اسم تخميني حقيقي", "fragment": "الحروف التي قرأتها فعلاً", "arabicName": "العربي", "confidence": "عالي/متوسط/منخفض", "dose": "الجرعة إن لمحتها", "frequency": "التكرار", "reason": "قرأت [fragment] فخمنت [name] لأن..."}
  ],
  "confidence": "عالي/متوسط/منخفض",
  "warnings": ["تنبيه أن التخمينات بثقة منخفضة وتحتاج تأكيد"]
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
