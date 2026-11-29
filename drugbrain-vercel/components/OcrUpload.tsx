"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
}

type VisionResult = {
  correctedText: string;
  transcribedText?: string;
  predictedDrugs: { name:string; arabicName?:string; dose?:string; frequency?:string; confidence:string; reason?:string }[];
  confidence?: string;
};

export default function OcrUpload({ label, value, onChange, placeholder }: Props) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const [visionResult, setVisionResult] = useState<VisionResult | null>(null);
  const [predictBusy, setPredictBusy] = useState(false);
  const [engine, setEngine] = useState<"vision"|"tesseract"|null>(null);

  const runOcr = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setOcrBusy(true);
    setOcrProgress(5);
    setOcrStatus("🧠 جاري القراءة بالذكاء البصري (Vision AI)...");
    setVisionResult(null);
    setEngine(null);

    // Try Vision AI first (most accurate for handwriting)
    try {
      const fd = new FormData();
      fd.append("image", file);
      // fake progress while waiting
      const progressTimer = setInterval(()=> setOcrProgress(p=> Math.min(85, p+4)), 400);

      const res = await fetch("/api/ocr-vision", { method:"POST", body: fd });
      clearInterval(progressTimer);

      if (res.ok) {
        const j = await res.json();
        if (j.parsed?.correctedText || j.parsed?.transcribedText) {
          const pr = j.parsed as VisionResult;
          setVisionResult(pr);
          setEngine("vision");
          const finalText = pr.correctedText || pr.transcribedText || "";
          if (finalText) onChange(finalText);
          setOcrProgress(100);
          setOcrStatus(`✅ قراءة Vision (${pr.confidence ?? "متوسط"} ثقة) — توقع ${pr.predictedDrugs?.length ?? 0} أدوية`);
          setOcrBusy(false);
          return;
        }
      }
      // if vision returned error, fall through to tesseract
      setOcrStatus("⚠️ Vision لم ينجح — نجرب OCR التقليدي...");
    } catch (e) {
      setOcrStatus("⚠️ Vision غير متاح — نجرب OCR التقليدي...");
    }

    // Fallback: Tesseract.js
    try {
      setOcrProgress(0);
      setOcrStatus("⏳ تحميل محرك OCR التقليدي...");
      const { preprocessImage } = await import("@/lib/ocr-preprocess");
      const enhanced = await preprocessImage(file);
      setOcrStatus("⏳ جاري تحميل اللغة...");

      const { createWorker } = await import("tesseract.js");
      const worker: any = await createWorker("eng+ara", 1, {
        logger: (m:any)=>{
          if(m.status==="recognizing text"){
            setOcrProgress(Math.round((m.progress||0)*100));
            setOcrStatus(`🔍 قراءة تقليدية... ${Math.round((m.progress||0)*100)}%`);
          }
        }
      });
      try{ await worker.setParameters({ tessedit_pageseg_mode:"6", preserve_interword_spaces:"1" }); }catch{}
      const { data } = await worker.recognize(enhanced);
      await worker.terminate();
      const text = (data.text||"").trim();
      if (text && text.length>3) {
        onChange(text);
        setEngine("tesseract");
        setOcrStatus(`✅ قراءة تقليدية (${Math.round(data.confidence??0)}% ثقة) — جاري التوقع الذكي...`);
        // Run correction pass
        setPredictBusy(true);
        try{
          const r = await fetch("/api/ocr-correct",{method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({text})});
          const j = await r.json();
          if (j.parsed?.correctedText) {
            setVisionResult(j.parsed);
            setOcrStatus(`✅ تم التصحيح — توقع ${j.parsed.predictedDrugs?.length ?? 0} أدوية`);
          } else setOcrStatus("✅ تمت القراءة — راجع النص");
        }catch{ setOcrStatus("✅ تمت القراءة — راجع النص"); }
        finally{ setPredictBusy(false); }
      } else {
        setOcrStatus("⚠️ الخط غير واضح — جرّب صورة أوضح أو اكتب يدوياً");
      }
    } catch(e:any){
      setOcrStatus(`❌ ${e?.message ?? e} — اكتب يدوياً`);
    } finally{ setOcrBusy(false); }
  }, [onChange]);

  function handleFile(f?:File){ if(f) runOcr(f); }

  return (
    <div className="mb-3">
      <label className="block text-sm font-bold mb-2">{label}</label>

      <div
        onDragOver={(e)=>e.preventDefault()}
        onDrop={(e)=>{ e.preventDefault(); const f=e.dataTransfer.files?.[0]; if(f) handleFile(f); }}
        className="border-2 border-dashed border-violet-500/25 rounded-2xl p-4 sm:p-5 text-center bg-white/[0.02] hover:bg-white/[0.04] transition"
      >
        <div className="text-2xl mb-1">📄</div>
        <div className="text-sm font-bold">ارفع صورة الروشتة</div>
        <div className="text-xs text-white/40 mt-1">ذكاء بصري متقدم — يقرأ حتى الخط الوحش ويتوقع الأدوية</div>
        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          <button type="button" onClick={()=>galleryRef.current?.click()} className="flex-1 sm:flex-none min-w-[150px] bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white font-bold px-5 py-3 rounded-xl shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2">
            🖼️ اختر من المعرض
          </button>
          <button type="button" onClick={()=>cameraRef.current?.click()} className="flex-1 sm:flex-none min-w-[150px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl transition flex items-center justify-center gap-2">
            📸 تصوير بالكاميرا
          </button>
        </div>
        <div className="text-[11px] text-white/25 mt-3">JPG / PNG / WEBP · اسحب وأفلت هنا</div>
        <input ref={galleryRef} type="file" accept="image/*,image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
      </div>

      {preview && (
        <div className="mt-3 relative">
          <img src={preview} alt="معاينة" className="max-h-56 rounded-xl border border-white/10 mx-auto shadow-lg" />
          <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2.5 py-1 rounded-full text-[11px] border border-white/10">
            {engine==="vision" ? "🧠 Vision AI" : engine==="tesseract" ? "🔤 OCR تقليدي" : "🖼️ معاينة"}
          </div>
          <button onClick={()=>{ setPreview(null); setOcrStatus(""); setVisionResult(null); setEngine(null); }} className="absolute top-2 right-2 text-xs bg-black/60 backdrop-blur px-3 py-1 rounded-full border border-white/10">✕ إزالة</button>
        </div>
      )}

      {ocrBusy && (
        <div className="mt-3 bg-violet-500/10 border border-violet-500/15 rounded-xl p-3">
          <div className="text-sm font-medium flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" /> {ocrStatus}
          </div>
          <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden mt-2">
            <div className="bg-gradient-to-l from-violet-600 to-fuchsia-500 h-2.5 rounded-full transition-all duration-500" style={{ width:`${ocrProgress}%` }} />
          </div>
          <div className="text-[11px] text-white/35 mt-1.5">💡 إضاءة قوية + ورقة مسطحة + قرّب الكاميرا = نتيجة أدق</div>
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className={`text-sm mt-3 rounded-xl px-3 py-2 border ${visionResult ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-200" : "bg-white/[0.04] border-white/10"}`}>{ocrStatus}</div>}

      {visionResult && visionResult.predictedDrugs?.length>0 && (
        <div className="mt-3 bg-gradient-to-br from-emerald-500/10 to-violet-500/10 border border-emerald-500/20 rounded-xl p-3 sm:p-4">
          <div className="font-black text-sm text-white flex items-center gap-2">🤖 الأدوية المتوقعة {engine==="vision" && <span className="text-[10px] bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision AI</span>}</div>
          <div className="text-xs text-white/50 mt-1">اضغط على أي دواء لإضافته — حتى لو الخط مش مقروء توقعناه:</div>
          <div className="flex flex-wrap gap-2 mt-3">
            {visionResult.predictedDrugs.map((d:any,i:number)=>(
              <button key={i} onClick={()=> onChange( value ? value + "\n" + d.name + (d.dose ? " "+d.dose:"") + (d.frequency ? " "+d.frequency:"") : d.name)} className="group text-xs bg-white/10 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-500/30 px-3 py-2.5 rounded-full flex flex-col items-start gap-0.5 transition text-right">
                <span className="flex items-center gap-1.5 font-bold"><span className={`w-2 h-2 rounded-full ${d.confidence==="عالي"?"bg-emerald-400":d.confidence==="متوسط"?"bg-amber-400":"bg-white/40"}`} />{d.name}</span>
                {(d.dose||d.frequency) && <span className="text-[11px] text-white/50 mr-3.5">{[d.dose,d.frequency].filter(Boolean).join(" · ")}</span>}
              </button>
            ))}
          </div>
          {visionResult.correctedText && visionResult.correctedText !== value && (
            <button onClick={()=>onChange(visionResult.correctedText)} className="mt-3 w-full text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition shadow-lg">
              ✨ استبدل بالنص المصحح الكامل
            </button>
          )}
          {visionResult.transcribedText && visionResult.transcribedText!==visionResult.correctedText && (
            <details className="mt-2">
              <summary className="text-xs text-white/40 cursor-pointer">📝 النص الحرفي كما في الصورة</summary>
              <div className="text-xs bg-black/20 rounded-lg p-2 mt-1 font-mono whitespace-pre-wrap">{visionResult.transcribedText}</div>
            </details>
          )}
        </div>
      )}
      {predictBusy && <div className="text-xs text-violet-300 mt-2 animate-pulse">🤖 جاري التوقع...</div>}

      <div className="mt-3">
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-white/70">📝 النص (عدّله قبل التحليل):</label>
          <span className="text-[11px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-white/40">{value.length} حرف</span>
        </div>
        <textarea value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} rows={5} className="input-field font-mono text-sm leading-relaxed" />
      </div>

      <div className="flex gap-2 mt-2 flex-wrap">
        <button type="button" onClick={async()=>{ try{ const t=await navigator.clipboard.readText(); if(t) onChange(t);}catch{} }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">📋 لصق</button>
        <button type="button" onClick={async()=>{ if(!value.trim()) return; setPredictBusy(true); try{ const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:value})}); const j=await r.json(); if(j.parsed) setVisionResult(j.parsed);}catch{} finally{setPredictBusy(false);} }} disabled={!value.trim()||predictBusy} className="text-xs bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full hover:bg-violet-500/25 disabled:opacity-40">🤖 توقع يدوياً</button>
        {value && <button type="button" onClick={()=>{ onChange(""); setPreview(null); setOcrStatus(""); setVisionResult(null); setEngine(null); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">🗑️ مسح</button>}
      </div>
    </div>
  );
}
