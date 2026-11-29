import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

const DRUG_PROMPT = (drug: string) => `ادّيني بطاقة معلومات منظمة جداً عن الدواء "${drug}" بالعربية المصرية.

التزم بهذا القالب بالضبط (عناوين ## مع الإيموجي):

## 💊 الاسم العلمي والتجاري
سطر تعريف + الاسم العلمي + أشهر الأسماء التجارية في جدول صغير

## 📋 الاستخدامات الأساسية
نقاط مختصرة (3-6)

## 💉 الجرعة حسب المريض الحالي
جدول: | الفئة | الجرعة | التكرار | ملاحظات | — راعِ عمر/وزن/حالات المريض الحالي بدقة

## ⚠️ موانع الاستعمال والاحتياطات
نقاط واضحة

## 🔄 التفاعلات الدوائية المهمة
جدول: | الدواء المتفاعل | الخطورة | الإجراء |

## 🤕 الآثار الجانبية
تصنيف: شائعة / نادرة/خطيرة

## 💡 نصيحة للمريض
3-4 نقاط عملية

## 📚 المصدر
اذكر المرجع (Clinical Pharmacology / Stockley / Mosby) باختصار إن وجد

مهم: منظم، مختصر، جداول Markdown صحيحة. لا تكتب مقدمة طويلة.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, drug } = body;
    if (!drug?.trim() || !patient) return NextResponse.json({ error: "ناقص drug أو patient" }, { status: 400 });
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "GROQ_API_KEY مش موجود — Vercel → Settings → Environment Variables" }, { status: 500 });
    const result = await askGroq(patient, DRUG_PROMPT(drug.trim()), { isTable: false });
    return NextResponse.json(result);
  } catch (e: any) {
    console.error("[drug] error:", e);
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
