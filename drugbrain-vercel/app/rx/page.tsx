"use client";
import { useState } from "react";
import OcrUpload from "@/components/OcrUpload";
import StructuredResult, { SkeletonPro } from "@/components/StructuredResult";
import { usePatient, PatientCard } from "@/lib/patient-context";
import SafetyBanner from "@/components/SafetyBanner";
import { ConfidenceLegend } from "@/components/ConfidenceMeter";
import EgyptMatchPanel from "@/components/EgyptMatchPanel";

export default function RxPage(){
  const { patient, patientBadge } = usePatient();
  const [rxText, setRxText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [result, setResult] = useState<{text:string;warning:boolean;title?:string}|null>(null);

  function saveHistory(entry:any){
    try{
      const raw=localStorage.getItem("pharmacy-brain-history");
      const arr=raw?JSON.parse(raw):[];
      const next=[{id:Date.now().toString(), date:new Date().toLocaleDateString('ar-EG'), ...entry}, ...arr].slice(0,50);
      localStorage.setItem("pharmacy-brain-history", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("pharmacy-history-save",{detail:next[0]}));
    }catch{}
  }

  async function analyze(){
    if(!rxText.trim()) return;
    setLoading(true); setError(null); setResult(null);
    const ac = new AbortController(); const t=setTimeout(()=>ac.abort(),26000);
    try{
      const res=await fetch("/api/prescription",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({patient,text:rxText}), signal: ac.signal});
      const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.error||`خطأ ${res.status}`);
      setResult({text:data.text, warning:data.warning, title:"🩺 تقرير الروشتة"});
      saveHistory({type:"rx", title:"روشتة: "+rxText.slice(0,30), text:data.text});
      setTimeout(()=>document.getElementById("rx-result")?.scrollIntoView({behavior:"smooth",block:"start"}),200);
    }catch(e:any){ setError(e?.name==="AbortError"?"انتهت المهلة — جرّب تاني":(e?.message??"خطأ")); }
    finally{ clearTimeout(t); setLoading(false); }
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 via-fuchsia-500/10 to-cyan-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">👁️ DrugBrain 2.0 — قارئ روشتات عالمي يقرا زي العين</h1>
        <p className="relative text-xs text-white/50 mt-1">يتجاهل الهيدر الملون • يقرا 1-8 أدوية بخط صغير/مايل • يطابق فوراً على 27,617 دواء مصري + يوريك سطر-بصورة مع ثقة A/B/C</p>
        <div className="relative flex gap-2 mt-3 flex-wrap">
          <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-2.5 py-1 rounded-full">🧠 تخمين بالحروف</span>
          <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">{patientBadge}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-4">
          <PatientCard compact />
          <SafetyBanner variant="compact" />
          <div className="glass-card p-3">
            <div className="text-xs font-black">🎯 نظام الثقة الجديد</div>
            <div className="text-[11px] text-white/50 leading-relaxed mt-1">كل دواء يظهر بنسبة ثقة + الحروف المقروءة → راجع يدوياً لو &lt;50%</div>
            <div className="mt-2"><ConfidenceLegend /></div>
          </div>
        </div>
        <section className="min-w-0">
          <div className="glass-card p-4 sm:p-5">
            <h2 className="font-black">📸 ارفع صورة الروشتة</h2>
            <p className="text-xs text-white/50 mt-1">هنقرأها مرتين (أصلية + محسّنة sharpen) ونفلتر الهبد أوتوماتيك — مع نسبة ثقة حقيقية ومراجعة</p>
            <OcrUpload label="📸 ارفع صورة الروشتة" value={rxText} onChange={setRxText} placeholder="أو اكتب نص الروشتة يدوياً: Panadol 500mg 3× يومياً..." />
            <button disabled={loading || !rxText.trim()} onClick={analyze} className="btn-primary w-full sm:w-auto disabled:opacity-50 mt-3">{loading?"⏳ جاري التحليل...":"🚀 حلل الروشتة"}</button>
            <div className="text-[11px] text-white/30 mt-2">💡 نصيحة: قرّب الكاميرا، اقص الحواف السوداء، إضاءة قوية — هتشوف بادج "قرأ: ... + % ثقة" لكل دواء</div>
          </div>

          <div id="rx-result" />
          {loading && <SkeletonPro />}
          {error && <div className="glass-card-warning p-4 mt-4"><div className="font-bold text-sm text-red-300">حصل خطأ</div><div className="text-sm text-red-200/80 mt-1">{error}</div><a href="/api/health" target="_blank" className="text-xs bg-white/10 border border-white/10 px-3 py-1.5 rounded-full mt-3 inline-block">🩺 فحص النظام</a></div>}
          {result && <><StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} /><div className="mt-3"><EgyptMatchPanel /></div></>}
          {!result && !loading && !error && (
            <div className="mt-4 space-y-3"><div className="text-center py-6 glass-card border-dashed"><div className="text-2xl">✨</div><div className="text-sm text-white/50 mt-2">ارفع روشتة وهنبدأ — التخمين بالحروف هيظهر مع الثقة</div></div><EgyptMatchPanel /></div>
          )}
          {result && !loading && <div className="mt-3 text-center"><a href="/egypt-db" className="text-xs bg-white/5 border border-white/10 px-3 py-2 rounded-full text-white/60 hover:bg-white/10">🇪🇬 افتح القاعدة المصرية الكاملة →</a></div>}
        </section>
      </div>
    </main>
  )
}
