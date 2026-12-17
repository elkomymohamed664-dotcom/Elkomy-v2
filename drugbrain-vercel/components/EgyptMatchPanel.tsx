"use client";
import { useState } from "react";

type M = { id:string; tradeEn:string; tradeAr?:string; generic:string; strength:string; form:string; manufacturer:string; score:number; by:string; hit:string };

export default function EgyptMatchPanel(){
  const [frag, setFrag] = useState("");
  const [matches, setMatches] = useState<M[]>([]);
  const [loading, setLoading] = useState(false);
  async function search(){
    if(!frag.trim()) return;
    setLoading(true);
    try{
      const r=await fetch("/api/egypt-match",{method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({fragment: frag, top:5})});
      const j=await r.json();
      setMatches(j.matches||[]);
    }catch{} finally{ setLoading(false); }
  }
  return (
    <div className="glass-card p-4">
      <h3 className="font-black text-sm">🇪🇬 مطابقة مصرية — Pharmacy-Aware</h3>
      <p className="text-[11px] text-white/50 mt-1 leading-relaxed">اكتب الحروف اللي قرأها OCR كما هي — نعرض أقرب 5 أسماء مصرية بثقة، بدون اختيار تلقائي</p>
      <div className="flex gap-2 mt-3">
        <input value={frag} onChange={e=>setFrag(e.target.value)} onKeyDown={e=>e.key==="Enter"&&search()} placeholder="مثال: ogmantin / بروفين / cataflm" className="input-field flex-1" />
        <button onClick={search} disabled={loading||!frag.trim()} className="btn-primary text-sm px-5 disabled:opacity-50">{loading?"⏳":"🔍 طابق"}</button>
      </div>
      <div className="text-[10px] text-white/40 mt-3">👇 أمثلة أخطاء OCR مقصودة للتجربة (اضغطي وشوفي التصحيح):</div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {["ogmantin→Augmentin","Cataflm→Cataflam","Zithromx→Zithromax","konkor→Concor","Panadol✓"].map(ex=>(
          <button key={ex} onClick={()=>{const typo=ex.split("→")[0].replace("✓",""); setFrag(typo); setTimeout(()=>search(),50);}} className="chip text-xs">{ex}</button>
        ))}
      </div>
      {matches.length>0 && (
        <div className="mt-4 space-y-2">
          <div className="text-xs font-black text-violet-300">📋 المرشحون — {matches.length} (لا نختار تلقائياً)</div>
          {matches.map(m=>(
            <div key={m.id} className="p-3 rounded-xl border flex gap-3 items-start bg-white/[0.03] border-white/10">
              <div className="flex-1 min-w-0">
                <div className="font-black text-sm text-white">{m.tradeEn} <span className="text-white/40 font-normal text-xs">· {m.tradeAr||""}</span></div>
                <div className="text-xs text-white/60 mt-1">{m.generic} · {m.strength} · {m.form} · {m.manufacturer}</div>
                <div className="text-[11px] text-white/40 mt-1">طابق: <b className="text-white">{m.hit}</b> via {m.by} · generic: {m.generic}</div>
              </div>
              <div className={`text-xs font-black px-3 py-2 rounded-full border flex-shrink-0 ${m.score>=0.85?"bg-emerald-500 text-white border-emerald-400":m.score>=0.7?"bg-amber-500 text-black border-amber-400":"bg-white/10 text-white/70 border-white/10"}`}>{Math.round(m.score*100)}%</div>
            </div>
          ))}
          <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl">⚠️ لا نعتمد اسم غير مؤكد دون مراجعة — المرشحون للمساعدة فقط، القرار للمستخدم/الصيدلي.</div>
        </div>
      )}
      {!matches.length && frag && !loading && <div className="mt-3 text-xs text-white/30 text-center">لا نتائج — جرب تهجئة أخرى أو افتح قاعدة مصر الكاملة /egypt-db</div>}
      <div className="mt-3 text-[11px] text-white/30">📊 Workflow: OCR → Fuzzy/Phonetic → مقارنة التركيز/الشكل → عرض 5 مرشحين + ثقة → مراجعة بشرية</div>
    </div>
  );
}
