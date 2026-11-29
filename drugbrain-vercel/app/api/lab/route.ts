import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";
export const runtime="nodejs"; export const maxDuration=60;
export async function POST(req:NextRequest){
  try{
    const {patient, text}=await req.json();
    if(!text?.trim()||!patient) return NextResponse.json({error:"ناقص text أو patient"},{status:400});
    const prompt = `فسّر نتائج التحاليل التالية مع مراعاة بيانات المريض (MOSBY مرجعك):

"${text}"

التزم بهذا القالب:

## 🩸 النتائج المستخرجة
جدول: | التحليل | القيمة | الطبيعي | الحالة (طبيعي/مرتفع/منخفض) |

## 📊 التفسير الإكلينيكي
فقرة مختصرة لكل تحليل غير طبيعي

## ⚠️ علامات تستدعي متابعة
تنبيهات مهمة حسب العمر/الحالات

## 💡 الخطوات المقترحة
فحوصات إضافية / متابعة / نمط حياة

## 📚 المصدر
Mosby's باختصار

منظم، جداول صحيحة، لا تشخيص نهائي — انصح بمراجعة الطبيب.`;
    const result=await askGroq(patient,prompt,{isTable:false});
    return NextResponse.json(result);
  }catch(e:any){return NextResponse.json({error:e?.message??"خطأ داخلي"},{status:500});}
}
