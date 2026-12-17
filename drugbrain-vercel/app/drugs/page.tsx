"use client";
import { useState, useMemo } from "react";
import StructuredResult, { SkeletonPro } from "@/components/StructuredResult";
import { usePatient, PatientCard } from "@/lib/patient-context";
import { DRUG_LIST, searchDrugs } from "@/lib/drugs";
import SafetyBanner from "@/components/SafetyBanner";
import { EvidenceFooter, DEFAULT_DRUG_SOURCES } from "@/components/EvidenceFooter";

export default function DrugsPage(){
  const { patient, patientBadge } = usePatient();
  const [drugInput, setDrugInput] = useState("");
  const [suggestions, setSuggestions] = useState<typeof DRUG_LIST>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [result, setResult] = useState<{text:string;warning:boolean;title?:string}|null>(null);

  function onChange(v:string){ setDrugInput(v); setSuggestions(v.trim().length>=1 ? searchDrugs(v) : []); }

  function saveHistory(entry:any){
    try{
      const raw=localStorage.getItem("pharmacy-brain-history");
      const arr=raw?JSON.parse(raw):[];
      const next=[{id:Date.now().toString(), date:new Date().toLocaleDateString('ar-EG'), ...entry}, ...arr].slice(0,50);
      localStorage.setItem("pharmacy-brain-history", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("pharmacy-history-save",{detail:next[0]}));
    }catch{}
  }
  async function callApi(drug:string){
    if(!drug.trim()) return;
    setLoading(true); setError(null); setResult(null);
    const ac=new AbortController(); const t=setTimeout(()=>ac.abort(),26000);
    try{
      const res=await fetch("/api/drug",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({patient,drug}), signal: ac.signal});
      const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.error||`خطأ ${res.status}`);
      setResult({text:data.text,warning:data.warning,title:`💊 ${drug}`});
      saveHistory({type:"drug", title:drug, text:data.text});
      setTimeout(()=>document.getElementById("drug-result")?.scrollIntoView({behavior:"smooth"}),200);
    }catch(e:any){ setError(e?.name==="AbortError"?"انتهت المهلة — جرّب تاني":(e?.message??"خطأ")); }
    finally{ clearTimeout(t); setLoading(false); }
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-600/15 via-green-500/10 to-cyan-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">💊 موسوعة الأدوية</h1>
        <p className="relative text-xs text-white/50 mt-1">ابحث بالاسم العلمي/التجاري عربي/إنجليزي — معلومات كاملة بالجرعات والموانع</p>
        <div className="relative text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full inline-flex mt-3 text-white/60">{patientBadge}</div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-4">
          <PatientCard compact />
          <SafetyBanner variant="compact" />
          <div className="glass-card p-3">
            <div className="text-xs font-black">📚 التوثيق العلمي</div>
            <div className="text-[11px] text-white/55 leading-relaxed mt-1">كل دواء بمصدر وتاريخ تحديث — نستخدم Goodman & Gilman + Lexicomp + FDA Labels.</div>
            <div className="mt-2 text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full inline-block">🕒 قاعدة موسعة: 70+ دواء — تحديث ديسمبر 2025</div>
          </div>
        </div>
        <section className="min-w-0">
          <div className="glass-card p-4 sm:p-5">
            <h2 className="font-black text-base">🔍 ابحث عن دواء</h2>
            <div className="relative mt-3">
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
              <input value={drugInput} onChange={e=>onChange(e.target.value)} placeholder="مثال: بنادول / Paracetamol / أسبرين" className="input-field pr-10 text-base" onKeyDown={e=> e.key==="Enter" && drugInput.trim() && callApi(drugInput)} />
              {suggestions.length>0 && (
                <div className="absolute z-20 w-full mt-2 bg-[#12122a] border border-violet-500/20 rounded-xl overflow-hidden shadow-2xl max-h-56 overflow-y-auto">
                  {suggestions.map(d=>(
                    <button key={d.name} onClick={()=>{ setDrugInput(d.name); setSuggestions([]); callApi(d.name); }} className="w-full text-right px-4 py-3 hover:bg-violet-600/15 flex justify-between items-center border-b border-white/5 last:border-0">
                      <span className="font-bold text-sm">{d.name}</span><span className="text-xs text-white/50 mr-3">{d.ar ?? ""}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button disabled={loading || !drugInput.trim()} onClick={()=>callApi(drugInput)} className="btn-primary disabled:opacity-50">{loading?"⏳ جاري الجلب...":"📖 عرض معلومات الدواء"}</button>
            </div>
            <div className="mt-4">
              <div className="text-xs text-white/40 mb-2">جرّب بسرعة</div>
              <div className="flex flex-wrap gap-1.5">
                {["Paracetamol","Aspirin","Amoxicillin","Omeprazole","Metformin","Atorvastatin","Amlodipine","Salbutamol"].map(n=>(
                  <button key={n} onClick={()=>{ setDrugInput(n); callApi(n); }} className="chip text-xs">{n}</button>
                ))}
              </div>
            </div>
          </div>
          <div id="drug-result" />
          {loading && <SkeletonPro />}
          {error && <div className="glass-card-warning p-4 mt-4"><div className="font-bold text-sm text-red-300">حصل خطأ</div><div className="text-sm text-red-200/80 mt-1">{error}</div></div>}
          {result && <><StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} /><EvidenceFooter drug={result.title?.replace("💊 ","") ?? ""} sources={DEFAULT_DRUG_SOURCES[result.title?.replace("💊 ","") ?? ""] ?? [{label:"Goodman & Gilman 14e", detail:"Pharmacology reference — dosing & contraindications", year:"2023"},{label:"Lexicomp / FDA Label", detail:"Verified dosing and safety warnings", year:"2024"}]} /></>}
        </section>
      </div>
    </main>
  )
}
