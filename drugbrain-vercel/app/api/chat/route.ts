import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";
export const runtime="nodejs"; export const maxDuration=60;
export async function POST(req:NextRequest){
  try{
    const {patient, query}=await req.json();
    if(!query?.trim()||!patient) return NextResponse.json({error:"ناقص query أو patient", hint:"ابعت patient + query"}, {status:400});
    if(!process.env.GROQ_API_KEY) return NextResponse.json({error:"GROQ_API_KEY مش موجود — Vercel → Settings → Environment Variables"},{status:500});
    const prompt = `أجب عن هذا الاستفسار الصيدلي بدقة ومنظمة:

"${query}"

استخدم هذا القالب:

## 📋 الإجابة المختصرة
سطرين يلخصان الإجابة

## 💉 التفاصيل (جرعة/استخدام/تفاعل حسب السؤال)
نقاط أو جدول حسب الحاجة — راعِ عمر/وزن/حالات المريض

## ⚠️ تنبيهات مهمة
إن وجدت

## 💡 نصيحة عملية
سطرين

## 📚 المصدر
مرجع مختصر إن وجد

منظم ومختصر.`;
    const result=await askGroq(patient,prompt,{isTable:false});
    return NextResponse.json({...result,_ms:Date.now()});
  }catch(e:any){ console.error("[chat] error:",e); return NextResponse.json({error:e?.message??"خطأ داخلي"}, {status:500}); }
}
