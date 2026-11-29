import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";
export const runtime = "nodejs"; export const maxDuration = 60;
export async function POST(req: NextRequest){
  try{
    const { patient, drugs } = await req.json();
    if(!drugs?.trim() || !patient) return NextResponse.json({ error:"ناقص drugs أو patient" }, { status:400 });
    const prompt = `افحص التفاعلات الدوائية بين هذه الأدوية بدقة (Stockley's مرجعك الأساسي):

"${drugs}"

التزم بهذا القالب:

## 🚨 الخلاصة التنفيذية
جملة واحدة: يوجد/لا يوجد تفاعل خطير + مستوى الخطورة (عالي/متوسط/منخفض)

## 📊 جدول التفاعلات
| الدواء أ | الدواء ب | نوع التفاعل | الخطورة | الميكانيزم باختصار | الإجراء المقترح |

## ⚠️ تنبيهات خاصة بالمريض الحالي
راعِ العمر/الوزن/الحالات (كلى/كبد/حمل...)

## 💡 التوصية
ماذا يفعل المريض/الصيدلي؟ بدائل إن وجدت

## 📚 المصدر
Stockley's / Clinical Pharmacology باختصار

منظم وجداول صحيحة.`;
    const result = await askGroq(patient, prompt, { isTable:true });
    return NextResponse.json(result);
  }catch(e:any){ return NextResponse.json({ error:e?.message ?? "خطأ داخلي" }, { status:500 }); }
}
