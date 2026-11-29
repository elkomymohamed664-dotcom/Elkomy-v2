import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";
export const runtime="nodejs"; export const maxDuration=60;
export async function POST(req:NextRequest){
  try{
    const {patient, text, structuredLabs}=await req.json();
    if(!text?.trim()||!patient) return NextResponse.json({error:"ناقص text أو patient"},{status:400});

    // If we have structured labs from Vision, include them for more accuracy
    const structuredBlock = structuredLabs && Array.isArray(structuredLabs) && structuredLabs.length > 0
      ? `\n\nبيانات مستخرجة آلياً بدقة (استخدمها كأساس):\n${structuredLabs.map((l:any)=> `- ${l.test} (${l.arabicName||""}): ${l.value} ${l.unit||""} | الطبيعي: ${l.reference||"غير محدد"} | الحالة: ${l.flag} | ثقة: ${l.confidence||"متوسط"}`).join("\n")}`
      : "";

    const prompt = `أنت استشاري تحاليل طبية خبير — مصدرك MOSBY's Manual + خبرة إكلينيكية.

بيانات المريض: ${patient.gender}، ${patient.age} سنة، ${patient.weight} كجم${patient.conditions?.length ? `، حالات: ${patient.conditions.join("، ")}` : ""}

نتائج التحاليل (نص من OCR):
"""
${text.slice(0, 5000)}
"""${structuredBlock}

التزم بهذا القالب بدقة (Markdown منظم بعناوين ## مع إيموجي):

## 🩸 النتائج المستخرجة
جدول دقيق: | التحليل | القيمة | الوحدة | الطبيعي | الحالة |
- ضع كل تحليل في صف منفصل
- الحالة: طبيعي / مرتفع / منخفض / حرج (استخدم حرج فقط لو القيمة خطيرة جداً)
- لو التحليل غير موجود في النص الأصلي لكنه في البيانات المستخرجة، أضفه

## 📊 التفسير الإكلينيكي
لكل تحليل غير طبيعي: اشرح معناه باختصار (سطرين لكل واحد)، وما قد يشير إليه، مع مراعاة عمر/جنس/حالات المريض.
لو كل القيم طبيعية: اذكر ذلك بوضوح وطمئن المريض.

## ⚠️ علامات تستدعي متابعة عاجلة
- اذكر فقط التحاليل الحرجة/المقلقة فعلاً
- اذا لا يوجد شيء عاجل، اكتب "لا توجد علامات تستدعي قلق عاجل حالياً"

## 💡 الخطوات المقترحة
- فحوصات إضافية مقترحة (إن وجدت)
- متابعة مع طبيب (تخصص مقترح)
- نصائح نمط حياة بسيطة (غذاء/شرب ماء/رياضة) حسب الحالة

## 📚 المصدر
Mosby's Manual + مرجع سريع

قواعد:
- منظم جداً، جداول صحيحة 100%، لا تخلط الأقسام
- لا تشخّص مرض نهائي — قل "قد يشير إلى" وانصح بمراجعة الطبيب
- مختصر مفيد — كل قسم 3-5 أسطر كحد أقصى
- لو البيانات المستخرجة تحتوي على أرقام، اعتمدها ولا تغيرها`;

    const result=await askGroq(patient,prompt,{isTable:false});
    return NextResponse.json(result);
  }catch(e:any){return NextResponse.json({error:e?.message??"خطأ داخلي"},{status:500});}
}
