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
  if(/حرج|critical|خطر/i.test(f)) return { row:"bg-red-500/15 border-r-4 border-r-red-500 shadow-[inset_0_0_16px_rgba(239,68,68,0.25)]", badge:"bg-red-600 text-white shadow-lg shadow-red-500/30 animate-pulse border border-red-400", dot:"bg-red-400", icon:"🔴" };
  if(/مرتفع|عالي|high/i.test(f)) return { row:"bg-red-500/10 border-r-4 border-r-red-500 hover:bg-red-500/15", badge:"bg-red-500 text-white shadow-md border border-red-400", dot:"bg-red-400", icon:"🔺" };
  if(/منخفض|low/i.test(f)) return { row:"bg-amber-500/12 border-r-4 border-r-amber-400 hover:bg-amber-500/15", badge:"bg-amber-400 text-black shadow-md border border-amber-300", dot:"bg-amber-400", icon:"🔻" };
  return { row:"bg-emerald-500/8 border-r-4 border-r-emerald-500/60", badge:"bg-emerald-500 text-white border border-emerald-400", dot:"bg-emerald-400", icon:"✅" };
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
    setOcrStatus(isLab ? "🧬 قراءة التحليل بالذكاء البصري..." : "🧠 قراءة الروشتة بالذكاء البصري...");
    setVisionRx(null); setVisionLab(null); setEngine(null);

    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("type", mode);
      const timer = setInterval(()=> setOcrProgress(p=> Math.min(85, p+4)), 400);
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
            setOcrStatus(`✅ تحليل Vision (${j.parsed.confidence ?? "متوسط"}) — استخرج ${j.parsed.extractedLabs.length} تحاليل`);
          } else if (!isLab && j.parsed.predictedDrugs) {
            setVisionRx(j.parsed);
            setOcrStatus(`✅ Vision (${j.parsed.confidence ?? "متوسط"}) — توقع ${j.parsed.predictedDrugs.length} أدوية`);
          } else {
            setOcrStatus("✅ تمت القراءة بالذكاء البصري — راجع النص");
          }
          setEngine("vision");
          setOcrBusy(false);
          return;
        }
      }
      setOcrStatus("⚠️ Vision لم ينجح — نجرب OCR التقليدي...");
    } catch { setOcrStatus("⚠️ Vision غير متاح — نجرب OCR التقليدي..."); }

    try {
      setOcrProgress(0);
      setOcrStatus("⏳ OCR التقليدي...");
      const { preprocessImage } = await import("@/lib/ocr-preprocess");
      const enhanced = await preprocessImage(file);
      const { createWorker } = await import("tesseract.js");
      const worker:any = await createWorker("eng+ara",1,{
        logger:(m:any)=>{ if(m.status==="recognizing text"){ setOcrProgress(Math.round((m.progress||0)*100)); setOcrStatus(`🔍 قراءة... ${Math.round((m.progress||0)*100)}%`);} }
      });
      try{ await worker.setParameters({ tessedit_pageseg_mode:"6", preserve_interword_spaces:"1"});}catch{}
      const { data } = await worker.recognize(enhanced);
      await worker.terminate();
      const text=(data.text||"").trim();
      if(text && text.length>3){
        onChange(text);
        setEngine("tesseract");
        setOcrStatus(`✅ OCR (${Math.round(data.confidence??0)}%) — جاري التصحيح الذكي...`);
        setPredictBusy(true);
        try{
          const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text, type: mode})});
          const j=await r.json();
          if(j.parsed?.correctedText){
            if(isLab) setVisionLab(j.parsed);
            else setVisionRx(j.parsed);
            setOcrStatus(`✅ مصحح — ${isLab ? `استخرج ${j.parsed.extractedLabs?.length ?? 0} تحاليل` : `توقع ${j.parsed.predictedDrugs?.length ?? 0} أدوية`}`);
          } else setOcrStatus("✅ تمت القراءة — راجع النص");
        }catch{ setOcrStatus("✅ تمت القراءة — راجع النص"); }
        finally{ setPredictBusy(false); }
      } else setOcrStatus("⚠️ غير واضح — صوّر أوضح أو اكتب يدوياً");
    } catch(e:any){ setOcrStatus(`❌ ${e?.message ?? e} — اكتب يدوياً`); }
    finally{ setOcrBusy(false); }
  }, [onChange, isLab, mode]);

  function handleFile(f?:File){ if(f) runOcr(f); }

  // counts for lab
  const labCounts = visionLab ? (()=>{ let h=0,l=0,c=0,n=0; for(const x of visionLab.extractedLabs){ if(/حرج|critical|خطر/i.test(x.flag)) c++; else if(/مرتفع|عالي|high/i.test(x.flag)) h++; else if(/منخفض|low/i.test(x.flag)) l++; else n++; } return {h,l,c,n, abnormal:h+l+c}; })() : null;

  return (
    <div className="mb-3">
      <label className="block text-sm font-bold mb-2">{label}</label>
      <div onDragOver={(e)=>e.preventDefault()} onDrop={(e)=>{ e.preventDefault(); const f=e.dataTransfer.files?.[0]; if(f) handleFile(f); }}
        className="border-2 border-dashed border-violet-500/25 rounded-2xl p-4 sm:p-5 text-center bg-white/[0.02] hover:bg-white/[0.04] transition">
        <div className="text-2xl mb-1">{isLab ? "🧬" : "📄"}</div>
        <div className="text-sm font-bold">{isLab ? "ارفع صورة التحليل" : "ارفع صورة الروشتة"}</div>
        <div className="text-xs text-white/40 mt-1">{isLab ? "نقرأ الجداول والأرقام حتى لو الصورة مهزوزة" : "حتى الخط الوحش هنحاول نتوقع الدواء"}</div>
        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          <button type="button" onClick={()=>galleryRef.current?.click()} className="flex-1 sm:flex-none min-w-[150px] bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white font-bold px-5 py-3 rounded-xl shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2">🖼️ من المعرض</button>
          <button type="button" onClick={()=>cameraRef.current?.click()} className="flex-1 sm:flex-none min-w-[150px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl transition flex items-center justify-center gap-2">📸 كاميرا</button>
        </div>
        <div className="text-[11px] text-white/25 mt-3">JPG / PNG / WEBP · اسحب وأفلت</div>
        <input ref={galleryRef} type="file" accept="image/*,image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
      </div>

      {preview && (
        <div className="mt-3 relative">
          <img src={preview} alt="معاينة" className="max-h-56 rounded-xl border border-white/10 mx-auto shadow-lg" />
          <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2.5 py-1 rounded-full text-[11px] border border-white/10">{engine==="vision" ? "🧠 Vision AI" : engine==="tesseract" ? "🔤 OCR" : "🖼️ معاينة"}</div>
          <button onClick={()=>{ setPreview(null); setOcrStatus(""); setVisionRx(null); setVisionLab(null); setEngine(null); }} className="absolute top-2 right-2 text-xs bg-black/60 backdrop-blur px-3 py-1 rounded-full border border-white/10">✕ إزالة</button>
        </div>
      )}

      {ocrBusy && (
        <div className="mt-3 bg-violet-500/10 border border-violet-500/15 rounded-xl p-3">
          <div className="text-sm font-medium flex items-center gap-2"><span className="w-4 h-4 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" /> {ocrStatus}</div>
          <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden mt-2"><div className="bg-gradient-to-l from-violet-600 to-fuchsia-500 h-2.5 rounded-full transition-all duration-500" style={{width:`${ocrProgress}%`}} /></div>
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className={`text-sm mt-3 rounded-xl px-3 py-2 border ${visionRx||visionLab ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-200" : "bg-white/[0.04] border-white/10"}`}>{ocrStatus}</div>}

      {/* Lab extracted table - HIGHLIGHTED */}
      {isLab && visionLab && visionLab.extractedLabs?.length>0 && (()=> {
        const s = flagStyle(""); // just to init
        return (
        <div className={`mt-3 rounded-xl p-3 sm:p-4 border-2 transition-all ${labCounts && labCounts.abnormal>0 ? "bg-gradient-to-br from-red-500/10 via-amber-500/5 to-transparent border-red-500/30 shadow-[0_0_24px_rgba(239,68,68,0.15)]" : "bg-emerald-500/5 border-emerald-500/20"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-black text-sm flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${labCounts && labCounts.abnormal>0 ? "bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "bg-emerald-500"}`} />
              <span className={labCounts && labCounts.abnormal>0 ? "text-red-300" : "text-emerald-300"}>🧪 التحاليل المستخرجة</span>
            </span>
            {engine==="vision" && <span className="text-[10px] bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision AI</span>}
            {labCounts && labCounts.abnormal>0 ? (
              <span className="text-[11px] bg-red-500 text-white px-3 py-1 rounded-full font-black animate-pulse shadow-lg">⚠️ {labCounts.abnormal} غير طبيعي</span>
            ) : (
              <span className="text-[11px] bg-emerald-500 text-white px-3 py-1 rounded-full font-black">✅ كل القيم طبيعية</span>
            )}
          </div>

          {/* legend */}
          <div className="flex flex-wrap gap-1.5 mt-2.5 text-[11px] font-bold">
            <span className="bg-red-500 text-white px-2.5 py-1 rounded-full flex items-center gap-1 shadow">🔴 مرتفع/حرج {labCounts?.h ? `(${labCounts.h})`:""}</span>
            <span className="bg-amber-400 text-black px-2.5 py-1 rounded-full flex items-center gap-1">🟡 منخفض {labCounts?.l ? `(${labCounts.l})`:""}</span>
            <span className="bg-emerald-500 text-white px-2.5 py-1 rounded-full flex items-center gap-1">✅ طبيعي {labCounts?.n ? `(${labCounts.n})`:""}</span>
          </div>

          {visionLab.summary && <div className="text-xs text-white/60 mt-2 bg-black/20 rounded-lg px-3 py-2 border border-white/5">{visionLab.summary}</div>}

          <div className="mt-3 overflow-hidden rounded-xl border-2 border-white/15 shadow-xl">
            <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="bg-gradient-to-r from-violet-600/40 to-cyan-500/30 text-white">
                <th className="px-3 py-2.5 text-right">التحليل</th><th className="px-3 py-2.5 text-center">القيمة</th><th className="px-3 py-2.5 text-center">الوحدة</th><th className="px-3 py-2.5">الطبيعي</th><th className="px-3 py-2.5 text-center">الحالة</th></tr></thead>
              <tbody>
                {visionLab.extractedLabs.map((l:any,i:number)=>{
                  const st=flagStyle(l.flag);
                  const isAbnormal = !/طبيعي|normal/i.test(l.flag);
                  return (
                  <tr key={i} className={`${st.row} transition-all ${isAbnormal ? "font-medium" : ""} ${i%2===0 ? "bg-white/[0.02]" : ""}`}>
                    <td className="px-3 py-3 font-black text-white text-[13px]">{l.test} {l.arabicName && <span className="text-white/45 text-[11px] font-normal">({l.arabicName})</span>}</td>
                    <td className={`px-3 py-3 text-center font-mono font-black text-[15px] ${isAbnormal ? "text-white" : "text-white/90"}`}>{l.value} {isAbnormal && <span className="text-[10px] ml-1">{st.icon}</span>}</td>
                    <td className="px-3 py-2.5 text-center text-white/50 text-[11px]">{l.unit ?? "—"}</td>
                    <td className="px-3 py-2.5 text-white/45 text-[11px]">{l.reference ?? "—"}</td>
                    <td className="px-3 py-2.5 text-center"><span className={`inline-flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-full font-black tracking-wide ${st.badge}`}>{st.icon} {l.flag}</span></td>
                  </tr>
                )})}
              </tbody>
            </table>
            </div>
          </div>

          {/* alert box for abnormal */}
          {labCounts && labCounts.abnormal>0 && (
            <div className="mt-3 bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2.5 flex gap-2 items-start">
              <span className="text-lg leading-none">🚨</span>
              <div className="text-xs leading-relaxed">
                <span className="font-black text-red-300">تنبيه:</span> <span className="text-white/80">فيه {labCounts.abnormal} تحليل خارج الطبيعي — {labCounts.c>0 ? `${labCounts.c} حرج `:""}{labCounts.h>0?`${labCounts.h} مرتفع `:""}{labCounts.l>0?`${labCounts.l} منخفض`:""} — راجع الطبيب فوراً.</span>
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-3">
            <button onClick={()=>{ const txt=visionLab.extractedLabs.map((l:any)=>`${l.test}: ${l.value} ${l.unit ?? ""} (طبيعي: ${l.reference ?? "—"}) [${l.flag}]`).join("\n"); onChange(txt); }} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-black py-3 rounded-xl transition shadow-lg">📋 انسخ كجدول منظم</button>
            {visionLab.correctedText && <button onClick={()=>onChange(visionLab.correctedText)} className="text-xs bg-white/10 border border-white/10 px-4 py-2 rounded-full hover:bg-white/15">✨ النص الكامل</button>}
          </div>
        </div>
        );
      })()}

      {/* Rx predicted drugs */}
      {!isLab && visionRx && visionRx.predictedDrugs?.length>0 && (
        <div className="mt-3 bg-emerald-500/8 border border-emerald-500/20 rounded-xl p-3 sm:p-4">
          <div className="font-black text-sm text-emerald-300 flex items-center gap-2">🤖 الأدوية المتوقعة {engine==="vision" && <span className="text-[10px] bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision AI</span>}</div>
          <div className="flex flex-wrap gap-2 mt-3">
            {visionRx.predictedDrugs.map((d:any,i:number)=>(
              <button key={i} onClick={()=> onChange(value ? value + "\n" + d.name + (d.dose ? " "+d.dose:"") : d.name)} className="text-xs bg-white/10 hover:bg-emerald-500/20 border border-white/10 px-3 py-2.5 rounded-full flex flex-col items-start transition text-right">
                <span className="flex items-center gap-1.5 font-bold"><span className={`w-2 h-2 rounded-full ${d.confidence==="عالي"?"bg-emerald-400":d.confidence==="متوسط"?"bg-amber-400":"bg-white/40"}`} />{d.name}</span>
                {(d.dose||d.frequency) && <span className="text-[11px] text-white/50 mr-3.5">{[d.dose,d.frequency].filter(Boolean).join(" · ")}</span>}
              </button>
            ))}
          </div>
          {visionRx.correctedText && <button onClick={()=>onChange(visionRx.correctedText)} className="mt-3 w-full text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg">✨ استخدم النص المصحح</button>}
        </div>
      )}
      {predictBusy && <div className="text-xs text-violet-300 mt-2 animate-pulse">🤖 جاري التوقع...</div>}

      <div className="mt-3">
        <div className="flex items-center justify-between mb-1"><label className="text-xs font-bold text-white/70">📝 النص (عدّله قبل التحليل):</label><span className="text-[11px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-white/40">{value.length} حرف</span></div>
        <textarea value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} rows={5} className="input-field font-mono text-sm leading-relaxed" />
      </div>
      <div className="flex gap-2 mt-2 flex-wrap">
        <button type="button" onClick={async()=>{ try{ const t=await navigator.clipboard.readText(); if(t) onChange(t);}catch{} }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">📋 لصق</button>
        <button type="button" onClick={async()=>{ if(!value.trim()) return; setPredictBusy(true); try{ const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:value, type: mode})}); const j=await r.json(); if(j.parsed){ if(isLab) setVisionLab(j.parsed); else setVisionRx(j.parsed);} }catch{} finally{setPredictBusy(false);} }} disabled={!value.trim()||predictBusy} className="text-xs bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full hover:bg-violet-500/25 disabled:opacity-40">🤖 توقع يدوياً</button>
        {value && <button type="button" onClick={()=>{ onChange(""); setPreview(null); setOcrStatus(""); setVisionRx(null); setVisionLab(null); setEngine(null); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">🗑️ مسح</button>}
      </div>
    </div>
  );
}
