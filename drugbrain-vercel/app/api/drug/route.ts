import { NextRequest, NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, drug } = body;
    if (!drug || !patient) {
      return NextResponse.json({ error: "ناقص drug أو patient" }, { status: 400 });
    }
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "GROQ_API_KEY مش موجود — ضيفه في Vercel" }, { status: 500 });
    }
    const result = await askGroq(
      patient,
      `ادّيني بطاقة معلومات كاملة عن الدواء "${drug}" بالعربي. اعرضها كـ Markdown فيها:\n1) 💊 الاسم العلمي والتجاري\n2) 📋 الاستخدامات\n3) 💉 الجرعة للكبار والأطفال (حسب وزن/عمر المريض الحالي)\n4) ⚠️ موانع الاستعمال\n5) 🔄 التفاعلات المهمة\n6) 🤕 الآثار الجانبية الشائعة\n7) 💡 نصيحة للمريض\nاستخدم عناوين وجداول Markdown حيث مناسب.`,
      { isTable: false }
    );
    return NextResponse.json(result);
  } catch (e: any) {
    console.error("[drug] error:", e);
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
