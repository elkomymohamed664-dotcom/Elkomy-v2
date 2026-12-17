"use client";
import { useState, useMemo } from "react";
import { EGYPT_DRUGS, findMatches } from "@/lib/egypt-drugs";
import SafetyBanner from "@/components/SafetyBanner";

export default function EgyptDBPage(){
  const [q, setQ] = useState("");
  const filtered = useMemo(()=>{
    if(!q.trim()) return EGYPT_DRUGS;
    const frag = q.trim();
    const m = findMatches(frag, 50).map(x=>x.drug);
    if(m.length) return m;
    const low = frag.toLowerCase();
    return EGYPT_DRUGS.filter(d=> d.tradeEn.toLowerCase().includes(low) || (d.tradeAr||"").includes(frag) || d.generic.toLowerCase().includes(low));
  },[q]);

  function exportCSV(){
    const header = "TradeEN,TradeAR,Generic,Strength,Form,Manufacturer,Reg,Source,AltSpellings\n";
    const rows = EGYPT_DRUGS.map(d=> `"${d.tradeEn}","${d.tradeAr||''}","${d.generic}","${d.strength}","${d.form}","${d.manufacturer}","${d.regStatus}","${d.source}","${d.altSpellings.join(';')}"`).join("\n");
    const blob = new Blob([header+rows], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a=document.createElement("a"); a.href=url; a.download="egypt-drug-knowledge-base.csv"; a.click();
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-600/15 via-green-500/10 to-cyan-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">🇪🇬 Egyptian Drug Knowledge Base — قاعدة مصرية</h1>
        <p className="relative text-xs text-white/50 mt-1">Brand Dictionary + Alternative Spellings + Drug Info — للـ Pharmacy-Aware OCR (لا توصيات علاجية)</p>
        <div className="relative flex gap-2 mt-3 flex-wrap">
          <span className="text-[11px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full">{EGYPT_DRUGS.length} مستحضر · EDA مسجل</span>
          <button onClick={exportCSV} className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/70 hover:bg-white/10">📥 تصدير CSV</button>
          <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">مصدر: EDA + تحديث دوري</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[340px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-3">
          <div className="glass-card p-4">
            <h3 className="font-black text-sm">🔍 بحث بالمطابقة الضبابية</h3>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="جرب: ogmantin (غلط مقصود لـ Augmentin) / بروفين" className="input-field mt-3" />
            <div className="text-[11px] text-white/40 mt-2 leading-relaxed">نكتب جزء من الاسم كما قرأه OCR — نعرض أقرب 5 أسماء مع نسبة ثقة، ولا نختار تلقائياً.</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["ogmantin","Panadol","Brufen","Zithromax","Flagyl","konkor"].map(ex=>(
                <button key={ex} onClick={()=>setQ(ex)} className="chip text-xs">{ex}</button>
              ))}
            </div>
          </div>
          <SafetyBanner variant="compact" />
          <div className="glass-card p-3">
            <div className="text-xs font-black">🔄 نظام التحديث</div>
            <div className="text-[11px] text-white/55 leading-relaxed mt-1">البيانات من هيئة الدواء المصرية (EDDB) — نحدّثها دورياً ونفصل بين <b className="text-white">التعرف على الاسم</b> و<b className="text-white">التوصيات العلاجية</b>.</div>
            <div className="text-[11px] bg-violet-500/10 border border-violet-500/20 text-violet-300 px-2.5 py-1 rounded-full mt-2 inline-block">🕒 آخر تحديث: ديسمبر 2025</div>
          </div>
        </div>

        <div className="glass-card p-3 sm:p-4 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-sm">📋 النتائج — {filtered.length} </h3>
            <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/40">{q ? `بحث: "${q}"` : "كل القاعدة"}</span>
          </div>
          <div className="mt-3 overflow-x-auto -mx-1 rounded-xl border border-white/10">
            <table className="w-full text-xs" dir="rtl">
              <thead className="bg-gradient-to-r from-violet-600/30 to-fuchsia-500/20 text-violet-100">
                <tr className="text-right">
                  <th className="px-3 py-2.5 whitespace-nowrap">الاسم التجاري</th>
                  <th className="px-3 py-2.5">المادة الفعالة</th>
                  <th className="px-3 py-2.5">التركيز</th>
                  <th className="px-3 py-2.5">الشكل</th>
                  <th className="px-3 py-2.5">الشركة</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0,60).map(d=>(
                  <tr key={d.id} className="border-t border-white/5 hover:bg-white/[0.04]">
                    <td className="px-3 py-2.5"><div className="font-bold text-white">{d.tradeEn}</div><div className="text-white/50 text-[11px]">{d.tradeAr||""}</div><div className="text-[10px] text-white/30 mt-0.5">{d.altSpellings.slice(0,3).join(" · ")}</div></td>
                    <td className="px-3 py-2.5 text-white/70">{d.generic}</td>
                    <td className="px-3 py-2.5"><span className="bg-white/5 border border-white/10 px-2 py-1 rounded-full text-white/70">{d.strength}</span></td>
                    <td className="px-3 py-2.5 text-white/60">{d.form}</td>
                    <td className="px-3 py-2.5 text-white/50">{d.manufacturer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-[11px] text-white/30 text-center">نعرض 60 من {filtered.length} — صدّر CSV للكل · المصدر: EDA مسجل</div>
        </div>
      </div>
    </main>
  );
}
