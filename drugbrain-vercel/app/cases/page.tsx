"use client";
import { useState } from "react";
import SafetyBanner from "@/components/SafetyBanner";

type Case = {
  id: string;
  title: string;
  vignette: string;
  labs: string;
  question: string;
  options: { id: string; text: string; correct?: boolean; why: string }[];
  teaching: string;
  level: string;
};

const CASES: Case[] = [
  {
    id: "case1", title: "🤒 حمى ومسكن — طفل 8 سنوات", level: "مبتدئ",
    vignette: "أم تطلب Paracetamol شراب لطفلها 8 سنوات (25kg) حرارة 38.8°C. الروشتة مكتوب فيها Paracetamol 250mg/5ml: 10ml كل 6 ساعات.",
    labs: "لا يوجد تحاليل — وزن 25kg · لا حساسية · لا أمراض كبد",
    question: "هل الجرعة آمنة؟ ماذا تفعل كصيدلي؟",
    options: [
      { id: "a", text: "الجرعة عالية — نعدّلها لـ 6ml (150mg) كل 6 ساعات", correct: true, why: "جرعة الأطفال 10-15mg/kg — لـ 25kg = 250-375mg. 10ml = 500mg مبالغ فيها." },
      { id: "b", text: "نعطي 10ml كما مكتوب", why: "تجاوز الجرعة قد يسبب سمية كبدية — غير آمن." },
      { id: "c", text: "نحوّل لـ Aspirin", why: "Aspirin ممنوع للأطفال بسبب Reye syndrome." },
    ],
    teaching: "جرعة Paracetamol للأطفال 10-15mg/kg/جرعة كل 4-6 ساعات، max 60mg/kg/day. راجع الوزن دائماً.",
  },
  {
    id: "case2", title: "💊 وارفارين + أسبرين — مسن 68 سنة", level: "متقدم",
    vignette: "مريض AF على Warfarin INR 2.4، يريد Aspirin للصداع. يأخذ أيضاً Omeprazole.",
    labs: "INR 2.4 (هدف 2-3) · Hb 13.2 · Creatinine 1.1",
    question: "ما خطورة إضافة Aspirin؟",
    options: [
      { id: "a", text: "خطر نزف عالي — لا نضيف Aspirin بدون استشارة", correct: true, why: "Warfarin + Aspirin = تضاعف خطر النزف (GI + Intracranial)." },
      { id: "b", text: "آمن — جرعة صغيرة لا تؤثر", why: "حتى low-dose Aspirin يزيد نزف مع anticoagulant." },
      { id: "c", text: "نوقف Warfarin ونعطي Aspirin", why: "لا نوقف anticoagulant في AF بدون قرار طبيب." },
    ],
    teaching: "تفاعل Pharmacodynamic: anticoagulant + antiplatelet = نزف. قيّم HAS-BLED وبدّل المسكن لـ Paracetamol إن أمكن.",
  },
  {
    id: "case3", title: "🧬 تحاليل كلى — شاب 30 سنة", level: "متوسط",
    vignette: "شاب يشتكي تعب — تحاليل: Creatinine 1.8 mg/dL (طبيعي 0.6-1.2), BUN 28, K+ 5.6, eGFR 42.",
    labs: "Creatinine 1.8 ↑ · K+ 5.6 ↑ · eGFR 42 ↓ · Hb 11.2 ↓",
    question: "ما أول توصية تعليمية؟",
    options: [
      { id: "a", text: "إحالة فورية لطبيب كلى — لا نعدّل أدوية وحدنا", correct: true, why: "CKD stage 3b مع hyperkalemia — يحتاج تقييم عاجل." },
      { id: "b", text: "ننصح بشرب ماء كثير فقط", why: "Hyperkalemia + ضعف كلى يحتاج تدخل طبي، ليس سوائل فقط." },
      { id: "c", text: "نوقف كل الأدوية", why: "إيقاف عشوائي قد يضر — الإحالة هي الأساس." },
    ],
    teaching: "تحاليل الكلى مرتبطة بالأدوية (NSAIDs, ACEi). التعليم: راقب K+ و eGFR وتجنب nephrotoxins — لكن القرار للطبيب.",
  },
];

export default function CasesPage() {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const c = CASES[active];
  const correct = c.options.find((o) => o.correct)?.id === picked;

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-600/15 via-teal-500/10 to-violet-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-cyan-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">🎮 Case Simulator — حالات تعليمية تفاعلية</h1>
        <p className="relative text-xs text-white/50 mt-1">درّب قرارك الصيدلي على حالات واقعية — مع تغذية راجعة فورية ومصادر</p>
        <div className="relative flex gap-2 mt-3">
          <span className="text-[11px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full">📚 3 حالات · 3 مستويات</span>
          <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">للطلاب فقط</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[300px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-3">
          <div className="glass-card p-3">
            <h3 className="font-black text-sm">📋 الحالات</h3>
            <div className="mt-3 space-y-2">
              {CASES.map((cs, i) => (
                <button key={cs.id} onClick={() => { setActive(i); setPicked(null); }} className={`w-full text-right p-3 rounded-xl border transition ${i === active ? "bg-violet-600 text-white border-violet-500" : "bg-white/[0.04] border-white/5 hover:bg-white/[0.08]"}`}>
                  <div className="text-xs font-black">{cs.title}</div>
                  <div className="text-[11px] opacity-70">{cs.level} · {cs.id}</div>
                </button>
              ))}
            </div>
          </div>
          <SafetyBanner variant="compact" />
        </div>

        <div className="glass-card p-4 sm:p-5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] bg-cyan-500/15 border border-cyan-500/20 text-cyan-300 px-2.5 py-1 rounded-full font-bold">{c.level}</span>
            <h2 className="font-black text-base">{c.title}</h2>
          </div>
          <div className="mt-3 grid gap-3">
            <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3">
              <div className="text-xs font-black text-violet-300">📖 القصة</div>
              <div className="text-xs text-white/60 leading-relaxed mt-1">{c.vignette}</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
              <div className="text-xs font-black text-amber-300">🧪 تحاليل/معطيات</div>
              <div className="text-xs text-white/70 mt-1">{c.labs}</div>
            </div>
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-3">
              <div className="text-sm font-black text-violet-200">{c.question}</div>
              <div className="mt-3 space-y-2">
                {c.options.map((o) => {
                  const isPicked = picked === o.id;
                  const isCorrect = o.correct;
                  let cls = "w-full text-right p-3 rounded-xl border flex gap-3 items-start transition ";
                  if (!picked) cls += "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]";
                  else if (isPicked && isCorrect) cls += "bg-emerald-500 text-white border-emerald-400 shadow";
                  else if (isPicked && !isCorrect) cls += "bg-red-500 text-white border-red-400 shadow";
                  else if (!isPicked && isCorrect) cls += "bg-emerald-500/15 border-emerald-500/30 text-emerald-300";
                  else cls += "bg-white/[0.02] border-white/5 opacity-60";
                  return (
                    <button key={o.id} onClick={() => setPicked(o.id)} className={cls}>
                      <span className="w-6 h-6 rounded-full bg-black/20 flex items-center justify-center text-xs font-black flex-shrink-0">{o.id.toUpperCase()}</span>
                      <div className="flex-1 text-xs leading-relaxed text-right">
                        <div className="font-bold">{o.text}</div>
                        {isPicked && <div className="mt-1 text-[11px] opacity-90 border-t border-white/15 pt-1">{o.why}</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
              {picked && (
                <div className={`mt-3 p-3 rounded-xl border text-xs leading-relaxed ${correct ? "bg-emerald-500/15 border-emerald-500/20 text-emerald-200" : "bg-red-500/15 border-red-500/20 text-red-200"}`}>
                  {correct ? "✅ أحسنت!" : "❌ ليس الأفضل — راجع التفسير"} — {c.teaching}
                  <div className="mt-2 flex gap-2 flex-wrap">
                    {CASES[active + 1] && (
                      <button onClick={() => { setActive((a) => a + 1); setPicked(null); }} className="btn-primary text-xs px-4 py-2">التالي ←</button>
                    )}
                    <button onClick={() => setPicked(null)} className="chip text-xs">إعادة</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
