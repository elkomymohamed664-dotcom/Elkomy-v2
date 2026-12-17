"use client";
import { useState } from "react";
import { EGYPT_DRUGS } from "@/lib/egypt-drugs";
export default function KnowledgeAdmin(){
  const [preview, setPreview] = useState<string>("");
  function handleFile(e:any){
    const f=e.target.files?.[0];
    if(!f) return;
    const r=new FileReader();
    r.onload=()=> setPreview(String(r.result).slice(0,5000));
    r.readAsText(f);
  }
  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 via-fuchsia-500/10 to-cyan-500/10 p-5">
        <h1 className="relative text-xl font-black">🛠️ إدارة Knowledge Base — المصري</h1>
        <p className="relative text-xs text-white/50 mt-1">استيراد/تصدير CSV · تدقيق المصدر · فصل التعرف عن التوصيات</p>
        <div className="relative flex gap-2 mt-3 flex-wrap">
          <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-2.5 py-1 rounded-full">{EGYPT_DRUGS.length} سجل</span>
          <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">مصدر: EDA · قابل للتحديث</span>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="glass-card p-4">
          <h3 className="font-black text-sm">📥 استيراد CSV</h3>
          <p className="text-xs text-white/50 mt-1">الأعمدة: TradeEN,TradeAR,Generic,Strength,Form,Manufacturer,Reg,Source,AltSpellings(; مفصولة)</p>
          <input type="file" accept=".csv" onChange={handleFile} className="mt-3 block w-full text-xs text-white/60 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-violet-600 file:text-white" />
          {preview && <pre className="mt-3 text-[11px] bg-black/30 border border-white/10 p-3 rounded-xl overflow-auto max-h-64">{preview}</pre>}
          <div className="mt-3 text-[11px] text-white/40">💡 حالياً المعاينة فقط — للدمج النهائي أرسل CSV للفريق للمراجعة قبل الدمج (لضمان التوثيق).</div>
        </div>
        <div className="glass-card p-4">
          <h3 className="font-black text-sm">📤 تصدير ومراجعة</h3>
          <button onClick={()=>{
            const header="TradeEN,TradeAR,Generic,Strength,Form,Manufacturer,Reg,Source,AltSpellings\n";
            const rows=EGYPT_DRUGS.map(d=> `"${d.tradeEn}","${d.tradeAr||''}","${d.generic}","${d.strength}","${d.form}","${d.manufacturer}","${d.regStatus}","${d.source}","${d.altSpellings.join(';')}"`).join("\n");
            const blob=new Blob([header+rows],{type:"text/csv"});
            const url=URL.createObjectURL(blob);
            const a=document.createElement("a");a.href=url;a.download="egypt-drug-knowledge-base.csv";a.click();
          }} className="btn-primary w-full mt-3">📥 تصدير كل القاعدة CSV</button>
          <div className="mt-3 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-xs leading-relaxed text-amber-200">
            ⚠️ فصل واضح: هذه القاعدة للتعرف على الاسم فقط — أي توصية علاجية تأتي من بند منفصل بمصدر ودليل، وليس من المطابقة اللغوية.
          </div>
          <div className="mt-3 text-xs text-white/50 leading-relaxed">🔄 دورة التحديث: سحب من EDDB → مراجعة صيدلي → تحديث AltSpellings → نشر → توثيق التاريخ في /egypt-db</div>
        </div>
      </div>
    </main>
  );
}
