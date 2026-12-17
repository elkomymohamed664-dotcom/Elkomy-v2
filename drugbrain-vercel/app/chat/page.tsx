"use client";
import { useState } from "react";
import StructuredResult, { SkeletonPro } from "@/components/StructuredResult";
import { usePatient, PatientCard } from "@/lib/patient-context";

export default function ChatPage(){
  const { patient, patientBadge } = usePatient();
  const [query, setQuery]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [result,setResult]=useState<{text:string;warning:boolean;title?:string}|null>(null);
  const [history, setHistory]=useState<{q:string,a:string}[]>([]);

  function saveHistory(entry:any){
    try{
      const raw=localStorage.getItem("pharmacy-brain-history");
      const arr=raw?JSON.parse(raw):[];
      const next=[{id:Date.now().toString(), date:new Date().toLocaleDateString('ar-EG'), ...entry}, ...arr].slice(0,50);
      localStorage.setItem("pharmacy-brain-history", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("pharmacy-history-save",{detail:next[0]}));
    }catch{}
  }
  async function ask(){
    if(!query.trim()) return;
    const q=query; setQuery("");
    setLoading(true); setError(null);
    const ac=new AbortController(); const t=setTimeout(()=>ac.abort(),26000);
    try{
      const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({patient,query:q}), signal: ac.signal});
      const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.error||`خطأ ${res.status}`);
      setResult({text:data.text,warning:data.warning,title:"💬 المساعد الذكي"});
      setHistory(h=>[{q,a:data.text},...h].slice(0,10));
      saveHistory({type:"chat", title:q.slice(0,30), text:data.text});
    }catch(e:any){ setError(e?.name==="AbortError"?"انتهت المهلة — جرّب تاني":(e?.message??"خطأ")); }
    finally{ clearTimeout(t); setLoading(false); }
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 via-indigo-500/10 to-cyan-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-violet-500/20 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">💬 المساعد الصيدلي الذكي</h1>
        <p className="relative text-xs text-white/50 mt-1">اسأل عن جرعة، بدائل، موانع — إجابة من الكتب + Groq مع مراعاة عمر/وزن المريض</p>
        <div className="relative text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full inline-flex mt-3 text-white/60">{patientBadge}</div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-4 mt-4 items-start">
        <div className="space-y-4">
          <PatientCard compact />
          <div className="glass-card p-4">
            <div className="font-bold text-sm">💡 جرّب تسأل</div>
            <div className="mt-2 space-y-1.5">
              {["جرعة البنادول لطفل 15 كجم؟","هل الأوجمنتين آمن في الحمل؟","بديل الكونكور؟","تفاعل وارفارين مع أسبرين؟"].map(ex=>(
                <button key={ex} onClick={()=>{ setQuery(ex); }} className="w-full text-right text-xs bg-white/[0.04] hover:bg-white/[0.08] border border-white/5 px-3 py-2 rounded-xl">{ex}</button>
              ))}
            </div>
          </div>
        </div>

        <section className="min-w-0">
          <div className="glass-card p-4 sm:p-5">
            <div className="relative">
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="مثال: جرعة البنادول لطفل 15 كجم؟" className="input-field pr-10" onKeyDown={e=> e.key==="Enter" && query.trim() && ask()} />
              <button onClick={ask} disabled={loading || !query.trim()} className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-bold transition">إرسال</button>
            </div>
            <div className="text-xs text-white/30 mt-2">اضغط Enter — الإجابة بتراعي بيانات المريض</div>
          </div>

          {loading && <SkeletonPro />}
          {error && <div className="glass-card-warning p-4 mt-4"><div className="font-bold text-sm text-red-300">حصل خطأ</div><div className="text-sm text-red-200/80 mt-1">{error}</div></div>}
          {result && <StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} />}

          {!result && !loading && !error && history.length===0 && (
            <div className="mt-4 text-center py-10 glass-card border-dashed">
              <div className="text-3xl">🧠</div>
              <div className="text-sm text-white/50 mt-2">اسأل أي حاجة — هنرد فوري من الكتب الأصلية</div>
            </div>
          )}

          {history.length>0 && (
            <div className="mt-4 glass-card p-4">
              <div className="font-bold text-sm">🕘 سجل الأسئلة</div>
              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                {history.map((h,i)=>(
                  <div key={i} className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                    <div className="text-xs font-bold text-violet-300">س: {h.q}</div>
                    <div className="text-[11px] text-white/40 mt-1 line-clamp-2">ج: {h.a.slice(0,120)}...</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
