"use client";
import { useState } from "react";
import { Molecule3D, MOLECULES } from "@/components/Molecule3D";
import SafetyBanner from "@/components/SafetyBanner";

export default function ExplorerPage() {
  const [idx, setIdx] = useState(0);
  const mol = MOLECULES[idx];
  const [showMoa, setShowMoa] = useState(true);
  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-violet-600/15 via-fuchsia-500/10 to-cyan-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-fuchsia-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">🧬 Pharma 3D Explorer — المستكشف الجزيئي</h1>
        <p className="relative text-xs text-white/50 mt-1">شوف تركيب الدواء 3D · استكشف Functional Groups · افهم MOA و Drug-Receptor بشكل تفاعلي</p>
        <div className="relative flex gap-2 mt-3 flex-wrap">
          <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-2.5 py-1 rounded-full">🔬 ربط التركيب بالفعالية</span>
          <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">SAR · Pharmacophore</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-3">
          <div className="glass-card p-4">
            <h3 className="font-black text-sm">💊 اختر دواء</h3>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {MOLECULES.map((m, i) => (
                <button key={m.name} onClick={() => setIdx(i)} className={`p-3 rounded-xl border text-right transition ${idx === i ? "bg-violet-600 text-white border-violet-500 shadow" : "bg-white/[0.04] border-white/10 hover:bg-white/[0.08]"}`}>
                  <div className="font-black text-xs">{m.name}</div>
                  <div className="text-[11px] opacity-70">{m.ar}</div>
                  <div className="text-[10px] mt-1 opacity-50">{m.formula}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setShowMoa((v) => !v)} className="flex-1 chip chip-active text-xs">{showMoa ? "🧠 إخفاء MOA" : "🧠 عرض MOA"}</button>
            </div>
          </div>

          <div className="glass-card p-4">
            <h4 className="font-black text-xs text-violet-300">🧪 Functional Groups</h4>
            <ul className="mt-2 space-y-1.5">
              {mol.groups.map((g) => (
                <li key={g} className="flex gap-2 text-xs text-white/70 bg-white/[0.03] border border-white/5 px-3 py-2 rounded-xl">
                  <span className="text-emerald-400">●</span> {g}
                </li>
              ))}
            </ul>
          </div>

          <SafetyBanner variant="compact" />
        </div>

        <div className="space-y-3 min-w-0">
          <div className="glass-card p-3 sm:p-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-black text-base">{mol.name} <span className="text-white/40 font-normal text-sm">— {mol.ar}</span> <span className="text-[11px] bg-white/5 border border-white/10 px-2 py-1 rounded-full ml-2">{mol.formula}</span></h2>
              <span className="text-[11px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full">Pharmacophore مميز</span>
            </div>
            <div className="mt-3">
              <Molecule3D mol={mol} auto />
            </div>
            <div className="mt-3 grid sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                <div className="font-black text-violet-300 text-xs">🎯 Mechanism</div>
                <div className="text-white/60 leading-relaxed mt-1">{mol.moa}</div>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                <div className="font-black text-cyan-300 text-xs">🔗 Receptor Interaction</div>
                <div className="text-white/60 leading-relaxed mt-1">{mol.receptor}</div>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                <div className="font-black text-emerald-300 text-xs">🧩 SAR Insight</div>
                <div className="text-white/60 leading-relaxed mt-1">
                  {mol.name === "Paracetamol" && "إزالة OH تلغي الفعالية · تحويل Amide يقلل السمية الكبدية"}
                  {mol.name === "Aspirin" && "Acetyl ضروري للأسيتلة غير العكوسة · COOH للذوبان والارتباط"}
                  {mol.name === "Amoxicillin" && "Beta-lactam أساسي · فتح الحلقة = فقدان فعالية · OH يحسّن الامتصاص"}
                  {mol.name === "Atorvastatin" && "Dihydroxy acid = pharmacophore · Fluorophenyl = قوة ارتباط · Pyrrole = انتقائية"}
                </div>
              </div>
            </div>
          </div>

          {showMoa && (
            <div className="glass-card p-4">
              <h3 className="font-black text-sm">⚡ MOA تفاعلي — {mol.name}</h3>
              <div className="mt-3 relative h-28 rounded-xl overflow-hidden border border-white/10 bg-gradient-to-r from-violet-600/15 to-cyan-500/10 p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-xl shadow flex-shrink-0">💊</div>
                <div className="flex-1 flex items-center gap-2 overflow-hidden">
                  <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-gradient-to-r from-violet-500 to-cyan-400 animate-pulse rounded-full" />
                  </div>
                  <span className="text-xs font-black bg-emerald-500 text-white px-2 py-1 rounded-full">Receptor</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center text-xl text-white flex-shrink-0">🧬</div>
                <div className="absolute bottom-1 left-3 right-3 text-[11px] text-white/50 text-center">الدواء يرتبط بالموقع النشط → تثبيط الإنزيم → أثر علاجي</div>
              </div>
              <div className="mt-3 text-xs text-white/50 leading-relaxed">
                هذا تمثيل تعليمي مبسّط — للمزيد افتح قسم <b className="text-white">Pharmacology</b> لشرح مفصّل بالمسارات والأدلة.
              </div>
            </div>
          )}

          <div className="glass-card p-4">
            <h4 className="font-black text-sm">📚 Evidence — مصادر التركيب</h4>
            <ul className="mt-2 text-xs text-white/60 leading-relaxed list-disc pr-5 space-y-1">
              <li>PubChem CID — Structure & 3D conformer (NCBI)</li>
              <li>DrugBank — SAR & Pharmacology</li>
              <li>Goodman & Gilman 14th ed. — Mechanisms</li>
            </ul>
            <div className="mt-3 text-[11px] bg-white/5 border border-white/10 px-3 py-2 rounded-full text-white/40">آخر تحديث: ديسمبر 2025 · للتعليم فقط</div>
          </div>
        </div>
      </div>
    </main>
  );
}
