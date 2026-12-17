"use client";
import { useState } from "react";
import SafetyBanner from "@/components/SafetyBanner";

const TOPICS = [
  {
    id: "paracetamol",
    name: "Paracetamol",
    moa: "مثبط انتقائي لـ COX في الجهاز العصبي المركزي — يقلل PGE2 في hypothalamus (خافض حرارة) وفي القشرة (مسكن). ليس مضاد التهاب قوي لأنه لا يثبط COX الطرفي بفعالية.",
    pk: "امتصاص سريع (Tmax 0.5-2h) · ارتباط بروتين 10-25% · أيض كبدي عبر Glucuronidation/Sulfation · مستقلب سام NAPQI عبر CYP2E1 · t½ 2-3h · إطراح كلوي.",
    sar: "p-aminophenol = أساس الفعالية · تعديل OH أو NH يلغي الفعالية · إضافة مجموعة lipophilic تزيد السمية الكبدية.",
    note: "الـ pharmacophore = حلقة أروماتية + OH بارا + أميد — أي تغيير يكسر الارتباط بـ Peroxidase site.",
  },
  {
    id: "aspirin",
    name: "Aspirin",
    moa: "أسيتلة غير عكوسة لـ Ser530 في COX-1 → تثبيط دائم لـ Thromboxane A2 → مضاد صفيحات مدى حياة الصفيحة (7-10 أيام). بجرعات عالية يثبط COX-2 أيضاً (مضاد التهاب).",
    pk: "يمتص سريعاً · يتحول لـ Salicylic acid · ارتباط بروتين عالي · t½ 0.3h (Aspirin) و 2-3h (Salicylate) · إطراح كلوي يعتمد pH.",
    sar: "Acetyl ضروري للأسيتلة · COOH يزيد الذوبان والارتباط بـ Arg120 · إزالة Acetyl = فقدان التأثير الصفيحي.",
    note: "مثال SAR كلاسيكي: Salicylic acid وحده = مسكن بلا تأثير صفيحي دائم.",
  },
  {
    id: "amox",
    name: "Amoxicillin",
    moa: "يرتبط بـ PBPs (Transpeptidase) → يمنع ربط Peptidoglycan → جدار ضعيف → تحلل بكتيري.",
    pk: "توافر حيوي 74-92% · لا يتأثر بالطعام · t½ 1-1.5h · إطراح كلوي · يعبر الحليب.",
    sar: "Beta-lactam حلقة أساسية · Thiazolidine تحمي · Amino + OH بارا تزيد الامتصاص الفموي والطيف.",
    note: "Amoxicillin = Ampicillin + OH بارا = امتصاص أفضل — SAR يحسّن PK دون فقدان MOA.",
  },
  {
    id: "ator",
    name: "Atorvastatin",
    moa: "مثبط تنافسي لـ HMG-CoA Reductase → ↓ تصنيع الكولسترول → ↑ LDL receptors كبدية → ↓ LDL-C 30-50%.",
    pk: "توافر 14% (First pass) · ارتباط بروتين 98% · CYP3A4 → مستقلبات فعالة · t½ 14h · إطراح صفراوي.",
    sar: "Dihydroxy acid = pharmacophore يحاكي HMG-CoA · Pyrrole + Fluorophenyl = قوة وانتقائية · Amide = ثبات.",
    note: "كل الستاتينات تشترك بنفس Pharmacophore — الاختلاف في Lipophilicity يحدد تفاعلات CYP.",
  },
];

export default function PharmaPage() {
  const [active, setActive] = useState(0);
  const t = TOPICS[active];
  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 via-fuchsia-500/10 to-cyan-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">📖 Pharmacology Deep Dive — علم الأدوية بعمق</h1>
        <p className="relative text-xs text-white/50 mt-1">MOA · SAR · PK لكل دواء — مع Evidence وربط 3D</p>
        <div className="relative flex gap-2 mt-3 flex-wrap">
          <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-2.5 py-1 rounded-full">Mechanism of Action</span>
          <span className="text-[11px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 px-2.5 py-1 rounded-full">Pharmacokinetics</span>
          <span className="text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full">SAR</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[300px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-3">
          <div className="glass-card p-3">
            <h3 className="font-black text-sm">🧬 اختر دواء</h3>
            <div className="mt-3 space-y-2">
              {TOPICS.map((topic, i) => (
                <button key={topic.id} onClick={() => setActive(i)} className={`w-full text-right p-3 rounded-xl border transition ${i === active ? "bg-violet-600 text-white border-violet-500 shadow" : "bg-white/[0.04] border-white/5 hover:bg-white/[0.08]"}`}>
                  <div className="font-black text-xs">{topic.name}</div>
                  <div className="text-[11px] opacity-70 truncate">{topic.moa.slice(0, 42)}...</div>
                </button>
              ))}
            </div>
          </div>
          <SafetyBanner variant="compact" />
          <div className="glass-card p-3">
            <div className="text-xs font-black">📚 المصادر</div>
            <ul className="mt-2 text-[11px] text-white/60 leading-relaxed list-disc pr-5">
              <li>Goodman & Gilman 14e</li>
              <li>DrugBank 5.0</li>
              <li>Lexicomp / FDA Labels 2024</li>
            </ul>
            <div className="mt-2 text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/40">🕒 آخر تحديث: ديسمبر 2025</div>
          </div>
        </div>

        <div className="space-y-3 min-w-0">
          <div className="glass-card p-4 sm:p-5">
            <h2 className="font-black text-lg">{t.name}</h2>
            <div className="mt-4 grid gap-3">
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
                <div className="font-black text-sm text-violet-300 flex items-center gap-2">🎯 Mechanism of Action</div>
                <p className="text-xs text-white/65 leading-relaxed mt-2">{t.moa}</p>
                <div className="mt-3 h-1 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-[88%] bg-gradient-to-r from-violet-500 to-fuchsia-500" /></div>
              </div>
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.06] p-4">
                <div className="font-black text-sm text-cyan-300 flex items-center gap-2">⏱️ Pharmacokinetics</div>
                <p className="text-xs text-white/65 leading-relaxed mt-2">{t.pk}</p>
              </div>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
                <div className="font-black text-sm text-emerald-300 flex items-center gap-2">🧩 SAR — علاقة التركيب بالفعالية</div>
                <p className="text-xs text-white/65 leading-relaxed mt-2">{t.sar}</p>
                <div className="mt-2 text-xs bg-white/5 border border-white/10 rounded-xl p-3 text-white/55">💡 {t.note}</div>
              </div>
            </div>
          </div>

          <div className="glass-card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="text-sm font-black">شوف التركيب 3D لنفس الدواء</div>
            <a href="/explorer" className="btn-primary text-sm px-5 py-2.5">🧬 افتح Explorer →</a>
          </div>
        </div>
      </div>
    </main>
  );
}
