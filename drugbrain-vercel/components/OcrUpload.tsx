"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  mode?: "rx" | "lab";
}

type VisionRx = {
  correctedText: string; transcribedText?: string;
  predictedDrugs: { name:string; arabicName?:string; dose?:string; frequency?:string; confidence:string; reason?:string }[];
  confidence?: string;
};
type VisionLab = {
  correctedText: string; transcribedText?: string;
  extractedLabs: { test:string; arabicName?:string; value:string; unit?:string; reference?:string; flag:string; confidence?:string }[];
  summary?: string; confidence?: string;
};

function flagStyle(flag:string){
  const f=(flag||"").trim();
  if(/حرج|critical|خطر/i.test(f)) return { row:"bg-red-500/[0.12] border-r-[3px] border-r-red-500", badge:"bg-red-500 text-white border border-red-400 shadow-sm", icon:"●" };
  if(/مرتفع|عالي|high/i.test(f)) return { row:"bg-red-500/[0.08] border-r-[3px] border-r-red-400", badge:"bg-red-500/90 text-white border border-red-400", icon:"▲" };
  if(/منخفض|low/i.test(f)) return { row:"bg-amber-500/[0.10] border-r-[3px] border-r-amber-400", badge:"bg-amber-400 text-zinc-900 border border-amber-300", icon:"▼" };
  return { row:"bg-emerald-500/[0.07] border-r-[3px] border-r-emerald-500/60", badge:"bg-emerald-500 text-white border border-emerald-400", icon:"✓" };
}

export default function OcrUpload({ label, value, onChange, placeholder, mode="rx" }: Props) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const [visionRx, setVisionRx] = useState<VisionRx | null>(null);
  const [visionLab, setVisionLab] = useState<VisionLab | null>(null);
  const [predictBusy, setPredictBusy] = useState(false);
  const [engine, setEngine] = useState<"vision"|"tesseract"|null>(null);

  const isLab = mode === "lab";

  const runOcr = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setOcrBusy(true);
    setOcrProgress(5);
    setOcrStatus(isLab ? "قراءة التحليل بالرؤية الحاسوبية…" : "قراءة الروشتة بالرؤية الحاسوبية…");
    setVisionRx(null); setVisionLab(null); setEngine(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("type", mode);
      const timer = setInterval(()=> setOcrProgress(p=> Math.min(86, p+4)), 380);
      const res = await fetch("/api/ocr-vision", { method:"POST", body: fd });
      clearInterval(timer);
      if (res.ok) {
        const j = await res.json();
        if (j.parsed?.correctedText || j.parsed?.transcribedText) {
          const finalText = j.parsed.correctedText || j.parsed.transcribedText || "";
          if (finalText) onChange(finalText);
          setOcrProgress(100);
          if (isLab && j.parsed.extractedLabs) {
            setVisionLab(j.parsed);
            setOcrStatus(`تم الاستخراج — ${j.parsed.extractedLabs.length} تحليل · ${j.parsed.confidence ?? "متوسط"}`);
          } else if (!isLab && j.parsed.predictedDrugs) {
            setVisionRx(j.parsed);
            setOcrStatus(`تم التعرف — ${j.parsed.predictedDrugs.length} دواء مقترح`);
          } else {
            setOcrStatus("تمت القراءة — راجع النص");
          }
          setEngine("vision");
          setOcrBusy(false);
          return;
        }
      }
      setOcrStatus("لم تنجح القراءة السريعة — نجرب الطريقة التقليدية…");
    } catch { setOcrStatus("القراءة السريعة غير متاحة — نجرب التقليدية…"); }

    try {
      setOcrProgress(0);
      setOcrStatus("معالجة الصورة…");
      const { preprocessImage } = await import("@/lib/ocr-preprocess");
      const enhanced = await preprocessImage(file);
      const { createWorker } = await import("tesseract.js");
      const worker:any = await createWorker("eng+ara",1,{
        logger:(m:any)=>{ if(m.status==="recognizing text"){ setOcrProgress(Math.round((m.progress||0)*100)); setOcrStatus(`قراءة… ${Math.round((m.progress||0)*100)}%`);} }
      });
      try{ await worker.setParameters({ tessedit_pageseg_mode:"6", preserve_interword_spaces:"1"});}catch{}
      const { data } = await worker.recognize(enhanced);
      await worker.terminate();
      const text=(data.text||"").trim();
      if(text && text.length>3){
        onChange(text);
        setEngine("tesseract");
        setOcrStatus(`OCR ${Math.round(data.confidence??0)}% — تحسين بالذكاء الاصطناعي…`);
        setPredictBusy(true);
        try{
          const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text, type: mode})});
          const j=await r.json();
          if(j.parsed?.correctedText){
            if(isLab) setVisionLab(j.parsed);
            else setVisionRx(j.parsed);
            setOcrStatus(`تم التحسين — ${isLab ? `${j.parsed.extractedLabs?.length ?? 0} تحليل` : `${j.parsed.predictedDrugs?.length ?? 0} دواء`}`);
          } else setOcrStatus("تمت القراءة — راجع النص");
        }catch{ setOcrStatus("تمت القراءة — راجع النص"); }
        finally{ setPredictBusy(false); }
      } else setOcrStatus("الصورة غير واضحة — حاول أوضح أو اكتب يدوياً");
    } catch(e:any){ setOcrStatus(`خطأ: ${e?.message ?? e} — اكتب يدوياً`); }
    finally{ setOcrBusy(false); }
  }, [onChange, isLab, mode]);

  function handleFile(f?:File){ if(f) runOcr(f); }
  const labCounts = visionLab ? (()=>{ let h=0,l=0,c=0,n=0; for(const x of visionLab.extractedLabs){ if(/حرج|critical|خطر/i.test(x.flag)) c++; else if(/مرتفع|عالي|high/i.test(x.flag)) h++; else if(/منخفض|low/i.test(x.flag)) l++; else n++; } return {h,l,c,n, abnormal:h+l+c}; })() : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold tracking-wide uppercase text-white/50">{label}</label>
        <span className="text-[11px] font-mono bg-white/[0.04] border border-white/10 px-2 py-0.5 rounded-full text-white/35">{value.length} حرف</span>
      </div>

      <div onDragOver={(e)=>e.preventDefault()} onDrop={(e)=>{ e.preventDefault(); const f=e.dataTransfer.files?.[0]; if(f) handleFile(f); }}
        className="rounded-[14px] border border-dashed border-white/10 bg-white/[0.025] hover:bg-white/[0.04] hover:border-violet-500/20 transition p-4 sm:p-5 text-center">
        <div className="w-9 h-9 mx-auto rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-white/70">{isLab ? "◈" : "◎"}</div>
        <div className="text-[13px] font-black mt-2">{isLab ? "ارفع صورة التحليل" : "ارفع صورة الروشتة"}</div>
        <div className="text-[11px] text-white/40 mt-1 max-w-[360px] mx-auto leading-relaxed">{isLab ? "ندعم الجداول والأرقام حتى لو الصورة مهزوزة — Vision AI يقرأ القيم بدقة." : "حتى الخط الصعب — نصحح الأسماء ونقترح الأدوية بثقة عالية/متوسطة."}</div>
        <div className="flex gap-2 justify-center mt-4">
          <button type="button" onClick={()=>galleryRef.current?.click()} className="px-4 py-2.5 rounded-full bg-white text-zinc-900 font-black text-[12.5px] hover:bg-zinc-100 transition shadow">من المعرض</button>
          <button type="button" onClick={()=>cameraRef.current?.click()} className="px-4 py-2.5 rounded-full bg-white/[0.06] border border-white/10 text-white font-bold text-[12.5px] hover:bg-white/10 transition">كاميرا</button>
        </div>
        <div className="text-[11px] text-white/25 mt-3">JPG · PNG · WEBP · اسحب وأفلت</div>
        <input ref={galleryRef} type="file" accept="image/*,image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
      </div>

      {preview && (
        <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/20">
          <img src={preview} alt="معاينة" className="max-h-56 mx-auto" />
          <div className="absolute top-2 left-2 bg-black/55 backdrop-blur px-2.5 py-1 rounded-full text-[11px] border border-white/10 text-white/80">{engine==="vision" ? "Vision AI" : engine==="tesseract" ? "OCR" : "معاينة"}</div>
          <button onClick={()=>{ setPreview(null); setOcrStatus(""); setVisionRx(null); setVisionLab(null); setEngine(null); }} className="absolute top-2 right-2 text-xs bg-black/55 backdrop-blur px-3 py-1 rounded-full border border-white/10 text-white">✕</button>
        </div>
      )}

      {ocrBusy && (
        <div className="rounded-xl border border-violet-500/15 bg-violet-500/8 p-3">
          <div className="text-[12.5px] font-semibold flex items-center gap-2 text-violet-200"><span className="w-4 h-4 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" /> {ocrStatus}</div>
          <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden mt-2.5"><div className="bg-gradient-to-l from-violet-600 to-violet-400 h-2 rounded-full transition-all duration-300" style={{width:`${ocrProgress}%`}} /></div>
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className={`text-[12.5px] rounded-xl px-3 py-2.5 border leading-relaxed ${visionRx||visionLab ? "bg-emerald-500/8 border-emerald-500/15 text-emerald-200" : "bg-white/[0.04] border-white/10 text-white/70"}`}>{ocrStatus}</div>}

      {/* Lab extracted */}
      {isLab && visionLab && visionLab.extractedLabs?.length>0 && (
        <div className={`rounded-xl border p-4 ${labCounts && labCounts.abnormal>0 ? "bg-red-500/[0.06] border-red-500/20" : "bg-emerald-500/[0.06] border-emerald-500/15"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${labCounts && labCounts.abnormal>0 ? "bg-red-500 animate-pulse" : "bg-emerald-500"}`} />
            <span className={`text-[12.5px] font-black ${labCounts && labCounts.abnormal>0 ? "text-red-200" : "text-emerald-200"}`}>النتائج المستخرجة</span>
            {engine==="vision" && <span className="text-[10px] font-bold bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision</span>}
            <span className="ml-auto text-[11px] font-bold bg-black/20 border border-white/10 px-2.5 py-1 rounded-full text-white/60">{visionLab.extractedLabs.length} بند</span>
            {labCounts && labCounts.abnormal>0 ? (
              <span className="text-[11px] font-black bg-red-500 text-white px-3 py-1 rounded-full">{labCounts.abnormal} غير طبيعي</span>
            ) : (
              <span className="text-[11px] font-black bg-emerald-500 text-white px-3 py-1 rounded-full">ضمن الطبيعي</span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3 text-[11px] font-bold">
            <span className="bg-red-500 text-white px-2.5 py-1 rounded-full">● مرتفع {labCounts?.h ? `· ${labCounts.h}`:""}</span>
            <span className="bg-amber-400 text-zinc-900 px-2.5 py-1 rounded-full">● منخفض {labCounts?.l ? `· ${labCounts.l}`:""}</span>
            <span className="bg-emerald-500 text-white px-2.5 py-1 rounded-full">✓ طبيعي</span>
          </div>

          {visionLab.summary && <div className="text-[11px] leading-5 text-white/60 mt-3 bg-black/20 rounded-lg px-3 py-2 border border-white/5">{visionLab.summary}</div>}

          <div className="mt-3 overflow-hidden rounded-xl border border-white/10 shadow-lg bg-black/10">
            <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="bg-white/[0.06] text-white/70">
                <th className="px-3 py-2.5 text-right font-extrabold tracking-wide uppercase text-[11px]">التحليل</th><th className="px-3 py-2.5 text-center font-bold">القيمة</th><th className="px-3 py-2.5 text-center font-bold">الوحدة</th><th className="px-3 py-2.5 font-bold">الطبيعي</th><th className="px-3 py-2.5 text-center font-bold">الحالة</th></tr></thead>
              <tbody>
                {visionLab.extractedLabs.map((l:any,i:number)=>{
                  const st=flagStyle(l.flag);
                  const isAbnormal = !/طبيعي|normal/i.test(l.flag);
                  return (
                  <tr key={i} className={`${st.row} ${isAbnormal ? "font-medium" : ""}`}>
                    <td className="px-3 py-3 font-black text-white text-[12.5px]">{l.test} {l.arabicName && <span className="text-white/40 text-[11px] font-medium">· {l.arabicName}</span>}</td>
                    <td className={`px-3 py-3 text-center font-mono font-black text-[14px] ${isAbnormal ? "text-white" : "text-white/85"}`}>{l.value}</td>
                    <td className="px-3 py-2.5 text-center text-white/45 text-[11px]">{l.unit ?? "—"}</td>
                    <td className="px-3 py-2.5 text-white/40 text-[11px]">{l.reference ?? "—"}</td>
                    <td className="px-3 py-2.5 text-center"><span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-black ${st.badge}`}>{st.icon} {l.flag}</span></td>
                  </tr>
                )})}
              </tbody>
            </table>
            </div>
          </div>

          {labCounts && labCounts.abnormal>0 && (
            <div className="mt-3 bg-amber-500/10 border border-amber-500/15 rounded-xl px-3 py-2.5 flex gap-2">
              <span className="text-amber-300">⚠</span>
              <p className="text-[11px] leading-5 text-white/70"><b className="text-amber-200">تنبيه سريري:</b> {labCounts.abnormal} قيمة خارج الطبيعي{labCounts.c?` · ${labCounts.c} حرج`:""}{labCounts.h?` · ${labCounts.h} مرتفع`:""}{labCounts.l?` · ${labCounts.l} منخفض`:""} — يُنصح بمراجعة الطبيب.</p>
            </div>
          )}

          <div className="flex gap-2 mt-3">
            <button onClick={()=>{ const txt=visionLab.extractedLabs.map((l:any)=>`${l.test}: ${l.value} ${l.unit ?? ""} (الطبيعي: ${l.reference ?? "—"}) [${l.flag}]`).join("\n"); onChange(txt); }} className="flex-1 bg-white text-zinc-900 font-black text-[12.5px] py-2.5 rounded-full hover:bg-zinc-100 transition">نسخ كجدول منظم</button>
            {visionLab.correctedText && <button onClick={()=>onChange(visionLab.correctedText)} className="text-xs font-semibold bg-white/10 border border-white/10 px-4 py-2 rounded-full hover:bg-white/15 text-white">النص الكامل</button>}
          </div>
        </div>
      )}

      {/* Rx predicted */}
      {!isLab && visionRx && visionRx.predictedDrugs?.length>0 && (
        <div className="rounded-xl border border-violet-500/15 bg-violet-500/[0.06] p-4">
          <div className="text-[12.5px] font-black text-violet-200 flex items-center gap-2">الأدوية المقترحة {engine==="vision" && <span className="text-[10px] bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision</span>}</div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {visionRx.predictedDrugs.map((d:any,i:number)=>(
              <button key={i} onClick={()=> onChange(value ? value + "\n" + d.name + (d.dose ? " "+d.dose:"") : d.name)} className="text-xs bg-white text-zinc-900 hover:bg-zinc-100 border border-zinc-200 px-3 py-2 rounded-full flex flex-col items-start transition text-right shadow-sm">
                <span className="flex items-center gap-1.5 font-black"><span className={`w-1.5 h-1.5 rounded-full ${d.confidence==="عالي"?"bg-emerald-500":d.confidence==="متوسط"?"bg-amber-400":"bg-zinc-300"}`} />{d.name}</span>
                {(d.dose||d.frequency) && <span className="text-[11px] text-zinc-500 mr-3">{[d.dose,d.frequency].filter(Boolean).join(" · ")}</span>}
              </button>
            ))}
          </div>
          {visionRx.correctedText && <button onClick={()=>onChange(visionRx.correctedText)} className="mt-3 w-full text-[12.5px] bg-violet-600 hover:bg-violet-500 text-white font-black py-2.5 rounded-full transition">استخدام النص المصحح</button>}
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <textarea value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} rows={4} className="w-full bg-transparent outline-none text-[13px] leading-6 placeholder:text-white/30 resize-none" />
        <div className="flex gap-1.5 mt-2 pt-2 border-t border-white/5">
          <button type="button" onClick={async()=>{ try{ const t=await navigator.clipboard.readText(); if(t) onChange(t);}catch{} }} className="text-[11px] font-semibold bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10 text-white/70">لصق</button>
          <button type="button" onClick={async()=>{ if(!value.trim()) return; setPredictBusy(true); try{ const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:value, type: mode})}); const j=await r.json(); if(j.parsed){ if(isLab) setVisionLab(j.parsed); else setVisionRx(j.parsed);} }catch{} finally{setPredictBusy(false);} }} disabled={!value.trim()||predictBusy} className="text-[11px] font-semibold bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full hover:bg-violet-500/20 disabled:opacity-40">تحسين بالنموذج</button>
          {value && <button type="button" onClick={()=>{ onChange(""); setPreview(null); setOcrStatus(""); setVisionRx(null); setVisionLab(null); setEngine(null); }} className="text-[11px] font-semibold bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10 text-white/60 mr-auto">مسح</button>}
          {predictBusy && <span className="text-[11px] text-violet-300 animate-pulse self-center">…</span>}
        </div>
      </div>
    </div>
  );
}
