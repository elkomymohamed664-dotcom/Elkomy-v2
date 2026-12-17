"use client";
import { useState } from "react";
import StructuredResult, { SkeletonPro } from "@/components/StructuredResult";
import { usePatient, PatientCard } from "@/lib/patient-context";
import SafetyBanner from "@/components/SafetyBanner";

export default function InteractionsPage(){
  const { patient, patientBadge } = usePatient();
  const [drugs, setDrugs] = useState("");
  const [loading, setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [result,setResult]=useState<{text:string;warning:boolean;title?:string}|null>(null);

  function saveHistory(entry:any){
    try{
      const raw=localStorage.getItem("pharmacy-brain-history");
      const arr=raw?JSON.parse(raw):[];
      const next=[{id:Date.now().toString(), date:new Date().toLocaleDateString('ar-EG'), ...entry}, ...arr].slice(0,50);
      localStorage.setItem("pharmacy-brain-history", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("pharmacy-history-save",{detail:next[0]}));
    }catch{}
  }
  async function check(){
    if(!drugs.trim()) return;
    setLoading(true); setError(null); setResult(null);
    const ac=new AbortController(); const t=setTimeout(()=>ac.abort(),26000);
    try{
      const res=await fetch("/api/interactions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({patient,drugs}), signal: ac.signal});
      const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.error||`خطأ ${res.status}`);
      setResult({text:data.text,warning:data.warning,title:"⚠️ نتيجة التعارضات"});
      saveHistory({type:"drug", title:"تعارضات: "+drugs.split("\n")[0], text:data.text});
    }catch(e:any){ setError(e?.name==="AbortError"?"انتهت المهلة — جرّب تاني":(e?.message??"خطأ")); }
    finally{ clearTimeout(t); setLoading(false); }
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-600/15 via-orange-500/10 to-red-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">⚠️ فحص التعارضات الدوائية</h1>
        <p className="relative text-xs text-white/50 mt-1">اكتب كل دواء في سطر — نكشف التفاعلات الخطيرة أوتوماتيك</p>
        <div className="relative text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full inline-flex mt-3 text-white/60">{patientBadge}</div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-4">
          <PatientCard compact />
          <SafetyBanner variant="compact" />
          <div className="glass-card p-3">
            <div className="text-xs font-black">⚠️ تصنيف الخطورة</div>
            <div className="text-[11px] text-white/55 leading-relaxed mt-1">كل تفاعل مصنف: 🔴 خطر عالي · 🟠 متوسط · 🟢 بسيط — مع السبب (PK/PD) والمصدر.</div>
          </div>
        </div>
        <section className="min-w-0">
          <div className="glass-card p-4 sm:p-5">
            <h2 className="font-black">🧪 أدخل أدويتك</h2>
            <p className="text-sm text-white/50 mt-1">كل دواء في سطر — مثال: Warfarin + Aspirin</p>
            <textarea value={drugs} onChange={e=>setDrugs(e.target.value)} placeholder={"Warfarin\nAspirin\nIbuprofen"} rows={5} className="input-field mt-3 font-mono text-sm" />
            <button disabled={loading || !drugs.trim()} onClick={check} className="btn-primary w-full sm:w-auto mt-3 disabled:opacity-50">{loading?"⏳ جاري الفحص...":"🚨 افحص الآن"}</button>
            <div className="mt-3 flex gap-1.5 flex-wrap">
              {["Warfarin + Aspirin","Metformin + Insulin","Amoxicillin + Paracetamol"].map(ex=>(
                <button key={ex} onClick={()=>setDrugs(ex.replace(/ \+ /g,"\n"))} className="chip text-xs">{ex}</button>
              ))}
            </div>
          </div>
          {loading && <SkeletonPro />}
          {error && <div className="glass-card-warning p-4 mt-4"><div className="font-bold text-sm text-red-300">حصل خطأ</div><div className="text-sm text-red-200/80 mt-1">{error}</div></div>}
          {result && <StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} />}
          {!result && !loading && !error && <div className="mt-4 text-center py-8 glass-card border-dashed"><div className="text-2xl">🛡️</div><div className="text-sm text-white/50 mt-2">فحص آمن وسريع — النتيجة مع تحذيرات واضحة</div></div>}
        </section>
      </div>
    </main>
  )
}
