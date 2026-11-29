import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, text } = body;
    if (!text?.trim() || !patient) return NextResponse.json({ error: "ناقص text أو patient" }, { status: 400 });
    const prompt = `حلل هذه الروشتة بدقة صيدلية (اعتبر OCR قد يكون فيه أخطاء إملائية):

"${text}"

التزم بهذا القالب:

## 🩺 الأدوية المستخرجة
جدول: | # | الدواء (علمي/تجاري) | الجرعة | التكرار | المدة | الملاحظات |

## 📊 تقييم الجرعات حسب المريض الحالي
هل الجرعات مناسبة لعمر/وزن/حالات المريض؟ اذكر أي تعديل مقترح.

## ⚠️ تنبيهات وموانع
أي موانع أو احتياطات خاصة بالمريض (حمل/رضاعة/كلى/كبد...)

## 🔄 تفاعلات محتملة
جدول التفاعلات الخطيرة إن وجدت

## 💡 توصية للصيدلي/المريض
نقاط عملية

## 📚 المصدر
مرجع مختصر

منظم + جداول صحيحة + مختصر مفيد.`;
    const result = await askGroq(patient, prompt, { isTable: true });
    return NextResponse.json(result);
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 }); }
}
