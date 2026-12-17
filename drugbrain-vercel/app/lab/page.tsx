"use client";
import { useState } from "react";
import OcrUpload from "@/components/OcrUpload";
import StructuredResult, { SkeletonPro } from "@/components/StructuredResult";
import { usePatient, PatientCard } from "@/lib/patient-context";
import SafetyBanner from "@/components/SafetyBanner";

export default function LabPage(){
  const { patient, patientBadge } = usePatient();
  const [labText, setLabText] = useState("");
  const [labStructured, setLabStructured] = useState<any[]|null>(null);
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
    if(!labText.trim()) return;
    setLoading(true); setError(null); setResult(null);
    const ac=new AbortController(); const t=setTimeout(()=>ac.abort(),26000);
    try{
      const res=await fetch("/api/lab",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({patient,text:labText,structuredLabs:labStructured}), signal: ac.signal});
      const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.error||`خطأ ${res.status}`);
      setResult({text:data.text,warning:data.warning,title:"🩸 تفسير التحاليل"});
      saveHistory({type:"lab", title:"تحاليل: "+labText.slice(0,30), text:data.text});
      setTimeout(()=>document.getElementById("lab-result")?.scrollIntoView({behavior:"smooth"}),200);
    }catch(e:any){ setError(e?.name==="AbortError"?"انتهت المهلة — جرّب تاني":(e?.message??"خطأ")); }
    finally{ clearTimeout(t); setLoading(false); }
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-600/15 via-teal-500/10 to-violet-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-cyan-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">🩸 تحليل التحاليل — Premium Report</h1>
        <p className="relative text-xs text-white/50 mt-1">بانر حرج للمشاكل + فلترة رؤوس الجداول + قراءة محسّنة للأرقام</p>
        <div className="relative text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full inline-flex mt-3 text-white/60">{patientBadge}</div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-4">
          <PatientCard compact />
          <SafetyBanner variant="compact" />
          <div className="glass-card p-3">
            <div className="text-xs font-black">🛡️ حدود التفسير</div>
            <div className="text-[11px] text-white/55 leading-relaxed mt-1">لا نشخّص مرض من رقم واحد — نربط النتائج بالأعراض والتاريخ. أي قيمة حرجة = إحالة فورية للطبيب.</div>
          </div>
        </div>
        <section className="min-w-0">
          <div className="glass-card p-4 sm:p-5">
            <h2 className="font-black">📸 ارفع صورة التحليل</h2>
            <OcrUpload mode="lab" label="📸 ارفع صورة التحليل" value={labText} onChange={setLabText} onLabData={setLabStructured} placeholder="أو اكتب النتائج: Hb 8.5, WBC 12, Creatinine 1.8..." />
            <button disabled={loading || !labText.trim()} onClick={analyze} className="btn-primary w-full sm:w-auto mt-3 disabled:opacity-50">{loading?"⏳ جاري التفسير...":"🧬 فسّر النتائج"}</button>
          </div>
          <div id="lab-result" />
          {loading && <SkeletonPro />}
          {error && <div className="glass-card-warning p-4 mt-4"><div className="font-bold text-sm text-red-300">حصل خطأ</div><div className="text-sm text-red-200/80 mt-1">{error}</div></div>}
          {result && <StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} />}
          {!result && !loading && !error && <div className="mt-4 text-center py-8 glass-card border-dashed"><div className="text-2xl">🧬</div><div className="text-sm text-white/50 mt-2">ارفع تقرير التحاليل وهنفسر كل رقم مع الحالات الحرجة</div></div>}
        </section>
      </div>
    </main>
  )
}
