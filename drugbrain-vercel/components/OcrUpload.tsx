"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  mode?: "rx" | "lab";
  onLabData?: (labs: any[] | null) => void;
}

type VisionRx = {
  correctedText: string; transcribedText?: string;
  predictedDrugs: { name:string; arabicName?:string; dose?:string; frequency?:string; confidence:string; reason?:string }[];
  confidence?: string;
};
type VisionLab = {
  correctedText: string; transcribedText?: string;
  extractedLabs: { test:string; arabicName?:string; value:string; unit?:string; reference?:string; flag:string; confidence?:string }[];
  summary?: string; confidence?: string; warnings?: string[];
};

function flagStyle(flag:string){
  const f=(flag||"").trim();
  if(/حرج|critical|خطر/i.test(f)) return { row:"bg-red-500/15 border-r-4 border-r-red-500 shadow-[inset_0_0_16px_rgba(239,68,68,0.25)]", badge:"bg-red-600 text-white shadow-lg shadow-red-500/30 animate-pulse border border-red-400", icon:"🔴" };
  if(/مرتفع|عالي|high/i.test(f)) return { row:"bg-red-500/10 border-r-4 border-r-red-500 hover:bg-red-500/15", badge:"bg-red-500 text-white shadow-md border border-red-400", icon:"🔺" };
  if(/منخفض|low/i.test(f)) return { row:"bg-amber-500/12 border-r-4 border-r-amber-400 hover:bg-amber-500/15", badge:"bg-amber-400 text-black shadow-md border border-amber-300", icon:"🔻" };
  return { row:"bg-emerald-500/8 border-r-4 border-r-emerald-500/60", badge:"bg-emerald-500 text-white border border-emerald-400", icon:"✅" };
}

export default function OcrUpload({ label, value, onChange, placeholder, mode="rx", onLabData }: Props) {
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
  const [quality, setQuality] = useState<{labCount:number, avgConf:string} | null>(null);

  const isLab = mode === "lab";

  const runOcr = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setOcrBusy(true);
    setOcrProgress(5);
    setOcrStatus(isLab ? "🧬 قراءة التحليل بدقة عالية..." : "🧠 قراءة الروشتة بالذكاء البصري...");
    setVisionRx(null); setVisionLab(null); setEngine(null); setQuality(null); onLabData?.(null);

    // Helper: try Vision with optional preprocessing
    async function tryVision(usePreprocess: boolean): Promise<any> {
      let sendFile = file;
      if (usePreprocess) {
        try {
          const { preprocessImage } = await import("@/lib/ocr-preprocess");
          sendFile = await preprocessImage(file, mode as any);
        } catch {}
      }
      const fd = new FormData();
      fd.append("image", sendFile);
      fd.append("type", mode);
      const res = await fetch("/api/ocr-vision", { method:"POST", body: fd });
      if (!res.ok) {
        const err = await res.json().catch(()=>({}));
        throw new Error(err.error || `Vision ${res.status}`);
      }
      return await res.json();
    }

    // Attempt 1: Vision original
    try {
      const timer = setInterval(()=> setOcrProgress(p=> Math.min(88, p+3)), 400);
      let data = await tryVision(false);
      clearInterval(timer);

      // If lab but no extractedLabs, try preprocessed version
      if (isLab && (!data.parsed?.extractedLabs || data.parsed.extractedLabs.length === 0)) {
        setOcrStatus("🔄 تحسين صورة التحليل وإعادة المحاولة...");
        setOcrProgress(40);
        try {
          const timer2 = setInterval(()=> setOcrProgress(p=> Math.min(92, p+2)), 300);
          const data2 = await tryVision(true);
          clearInterval(timer2);
          if (data2.parsed?.extractedLabs?.length > (data.parsed?.extractedLabs?.length || 0)) {
            data = data2;
          }
        } catch {}
      }

      if (data.parsed?.correctedText || data.parsed?.transcribedText) {
        const finalText = data.parsed.correctedText || data.parsed.transcribedText || "";
        if (finalText) onChange(finalText);
        setOcrProgress(100);
        if (isLab && data.parsed.extractedLabs) {
          setVisionLab(data.parsed);
          onLabData?.(data.parsed.extractedLabs || null);
          const avgConf = data.parsed.confidence || "متوسط";
          setQuality({ labCount: data.parsed.extractedLabs.length, avgConf });
          // Detailed status with quality
          const abnormal = data.parsed.extractedLabs.filter((x:any)=> !/طبيعي|normal/i.test(x.flag)).length;
          const lowConf = data.parsed.extractedLabs.filter((x:any)=> x.confidence === "منخفض").length;
          let status = `✅ Vision • ${data.parsed.extractedLabs.length} تحليل • ثقة ${avgConf}`;
          if (abnormal > 0) status += ` • ⚠️ ${abnormal} غير طبيعي`;
          if (lowConf > 0) status += ` • ${lowConf} يحتاج مراجعة`;
          setOcrStatus(status);
        } else if (!isLab && data.parsed.predictedDrugs) {
          setVisionRx(data.parsed);
          setOcrStatus(`✅ Vision (${data.parsed.confidence ?? "متوسط"}) — ${data.parsed.predictedDrugs.length} دواء`);
        } else {
          setOcrStatus("✅ تمت القراءة — راجع النص");
        }
        setEngine("vision");
        setOcrBusy(false);
        return;
      }
      setOcrStatus("⚠️ Vision لم يستخرج بيانات — نجرب OCR التقليدي...");
    } catch (e:any) {
      setOcrStatus(`⚠️ Vision غير متاح (${e?.message?.slice(0,80) || "خطأ"}) — نجرب OCR التقليدي...`);
    }

    // Fallback: Tesseract with LAB-specific mode
    try {
      setOcrProgress(0);
      setOcrStatus(isLab ? "⏳ قراءة جدول التحاليل..." : "⏳ OCR التقليدي...");
      const { preprocessImage } = await import("@/lib/ocr-preprocess");
      const enhanced = await preprocessImage(file, mode as any);
      const { createWorker } = await import("tesseract.js");
      const worker:any = await createWorker(isLab ? "eng" : "eng+ara", 1, {
        logger:(m:any)=>{ if(m.status==="recognizing text"){ setOcrProgress(Math.round((m.progress||0)*100)); setOcrStatus(`🔍 قراءة ${isLab ? "الجدول" : ""}... ${Math.round((m.progress||0)*100)}%`);} }
      });
      try{
        // PSM 6 = uniform block for lab tables, PSM 6 also good for rx
        await worker.setParameters({ tessedit_pageseg_mode: isLab ? "6" : "6", tessedit_char_whitelist: isLab ? "0123456789.,-ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/%() " : undefined, preserve_interword_spaces: "1" });
      }catch{}
      const { data } = await worker.recognize(enhanced);
      await worker.terminate();
      const text=(data.text||"").trim();
      if(text && text.length>4){
        onChange(text);
        setEngine("tesseract");
        setOcrStatus(`✅ OCR (${Math.round(data.confidence??0)}%) — تصحيح ذكي للأرقام...`);
        setPredictBusy(true);
        try{
          const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text, type: mode})});
          const j=await r.json();
          if(j.parsed?.correctedText){
            // For lab, also update corrected text to textarea
            if (isLab && j.parsed.correctedText) {
              onChange(j.parsed.correctedText);
            }
            if(isLab) { setVisionLab(j.parsed); onLabData?.(j.parsed.extractedLabs || null); }
            else setVisionRx(j.parsed);
            const abnormal = j.parsed.extractedLabs?.filter((x:any)=> !/طبيعي/i.test(x.flag)).length ?? 0;
            setOcrStatus(`✅ مصحح — ${isLab ? `${j.parsed.extractedLabs?.length ?? 0} تحليل${abnormal ? ` • ${abnormal} غير طبيعي` : ""}` : `${j.parsed.predictedDrugs?.length ?? 0} دواء`} • راجع الأرقام`);
          } else setOcrStatus("✅ تمت القراءة — راجع النص وتأكد من الأرقام");
        }catch{ setOcrStatus("✅ تمت القراءة — راجع النص"); }
        finally{ setPredictBusy(false); }
      } else setOcrStatus("⚠️ الصورة غير واضحة — قرّب الكاميرا أو أضيء الإضاءة");
    } catch(e:any){ setOcrStatus(`❌ ${e?.message ?? e} — اكتب يدوياً`); }
    finally{ setOcrBusy(false); }
  }, [onChange, isLab, mode]);

  function handleFile(f?:File){ if(f) runOcr(f); }
  const labCounts = visionLab ? (()=>{ let h=0,l=0,c=0,n=0; for(const x of visionLab.extractedLabs){ if(/حرج|critical|خطر/i.test(x.flag)) c++; else if(/مرتفع|عالي|high/i.test(x.flag)) h++; else if(/منخفض|low/i.test(x.flag)) l++; else n++; } return {h,l,c,n, abnormal:h+l+c}; })() : null;

  return (
    <div className="mb-3">
      <label className="block text-sm font-bold mb-2">{label} {isLab && <span className="text-[10px] font-normal bg-cyan-500/15 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded-full mr-2">دقة عالية للأرقام</span>}</label>
      <div onDragOver={(e)=>e.preventDefault()} onDrop={(e)=>{ e.preventDefault(); const f=e.dataTransfer.files?.[0]; if(f) handleFile(f); }}
        className={`border-2 border-dashed rounded-2xl p-4 sm:p-5 text-center transition ${isLab ? "border-cyan-500/25 bg-cyan-500/[0.02] hover:bg-cyan-500/[0.04] hover:border-cyan-500/30" : "border-violet-500/25 bg-white/[0.02] hover:bg-white/[0.04]"}`}>
        <div className="text-2xl mb-1">{isLab ? "🧬" : "📄"}</div>
        <div className="text-sm font-bold">{isLab ? "ارفع صورة التحليل (جدول/تقرير)" : "ارفع صورة الروشتة"}</div>
        <div className="text-xs text-white/40 mt-1 leading-relaxed">{isLab ? "نستخرج كل التحاليل: الاسم + القيمة + الوحدة + الطبيعي + الحالة — بدقة الفاصلة العشرية" : "حتى الخط الوحش هنحاول نتوقع الدواء"}</div>
        {isLab && <div className="text-[11px] text-amber-300/80 mt-2 bg-amber-500/10 border border-amber-500/15 rounded-lg px-3 py-1.5 inline-block">💡 صوّر الجدول كاملاً بإضاءة جيدة — تجنب القص</div>}
        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          <button type="button" onClick={()=>galleryRef.current?.click()} className={`flex-1 sm:flex-none min-w-[150px] font-bold px-5 py-3 rounded-xl shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2 ${isLab ? "bg-gradient-to-br from-cyan-600 to-teal-500 text-white" : "bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white"}`}>🖼️ من المعرض</button>
          <button type="button" onClick={()=>cameraRef.current?.click()} className="flex-1 sm:flex-none min-w-[150px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl transition flex items-center justify-center gap-2">📸 كاميرا</button>
        </div>
        <div className="text-[11px] text-white/25 mt-3">JPG / PNG / WEBP · اسحب وأفلت · حتى 8MB</div>
        <input ref={galleryRef} type="file" accept="image/*,image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
      </div>

      {preview && (
        <div className="mt-3 relative group">
          <img src={preview} alt="معاينة" className="max-h-64 rounded-xl border border-white/10 mx-auto shadow-lg w-full object-contain bg-black/10" />
          <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2.5 py-1 rounded-full text-[11px] border border-white/10 flex items-center gap-1.5">{engine==="vision" ? "🧠 Vision AI • دقة عالية" : engine==="tesseract" ? "🔤 OCR تقليدي" : "🖼️ معاينة"} {quality && <span className="bg-white/15 px-1.5 py-0.5 rounded-full text-[10px]">{quality.labCount} تحليل</span>}</div>
          <button onClick={()=>{ setPreview(null); setOcrStatus(""); setVisionRx(null); setVisionLab(null); setEngine(null); setQuality(null); onLabData?.(null); }} className="absolute top-2 right-2 text-xs bg-black/60 backdrop-blur px-3 py-1 rounded-full border border-white/10 hover:bg-black/80">✕ إزالة</button>
        </div>
      )}

      {ocrBusy && (
        <div className="mt-3 bg-violet-500/10 border border-violet-500/15 rounded-xl p-3">
          <div className="text-sm font-medium flex items-center gap-2"><span className="w-4 h-4 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" /> {ocrStatus}</div>
          <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden mt-2"><div className="bg-gradient-to-l from-violet-600 to-fuchsia-500 h-2.5 rounded-full transition-all duration-500" style={{width:`${ocrProgress}%`}} /></div>
          {isLab && <div className="text-[11px] text-white/40 mt-2">يتم تحليل الجداول والأرقام بدقة — لا تغلق الصفحة</div>}
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className={`text-sm mt-3 rounded-xl px-3 py-2.5 border leading-relaxed ${visionRx||visionLab ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-200" : "bg-white/[0.04] border-white/10"}`}>{ocrStatus}</div>}

      {/* Lab extracted table - HIGHLIGHTED with quality */}
      {isLab && visionLab && visionLab.extractedLabs?.length>0 && (()=> {
        return (
        <div className={`mt-3 rounded-xl p-3 sm:p-4 border-2 transition-all ${labCounts && labCounts.abnormal>0 ? "bg-gradient-to-br from-red-500/10 via-amber-500/5 to-transparent border-red-500/30 shadow-[0_0_24px_rgba(239,68,68,0.15)]" : "bg-emerald-500/5 border-emerald-500/20"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-black text-sm flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${labCounts && labCounts.abnormal>0 ? "bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "bg-emerald-500"}`} />
              <span className={labCounts && labCounts.abnormal>0 ? "text-red-300" : "text-emerald-300"}>🧪 التحاليل المستخرجة</span>
            </span>
            {engine==="vision" && <span className="text-[10px] bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision AI • عالي الدقة</span>}
            {quality && <span className="text-[10px] bg-black/30 border border-white/10 px-2 py-0.5 rounded-full text-white/60">ثقة {quality.avgConf}</span>}
            {labCounts && labCounts.abnormal>0 ? (
              <span className="text-[11px] bg-red-500 text-white px-3 py-1 rounded-full font-black animate-pulse shadow-lg">⚠️ {labCounts.abnormal} غير طبيعي</span>
            ) : (
              <span className="text-[11px] bg-emerald-500 text-white px-3 py-1 rounded-full font-black">✅ كل القيم طبيعية</span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 mt-2.5 text-[11px] font-bold">
            <span className="bg-red-500 text-white px-2.5 py-1 rounded-full flex items-center gap-1 shadow">🔴 مرتفع/حرج {labCounts?.h || labCounts?.c ? `(${ (labCounts?.h||0)+(labCounts?.c||0)})`:""}</span>
            <span className="bg-amber-400 text-black px-2.5 py-1 rounded-full flex items-center gap-1">🟡 منخفض {labCounts?.l ? `(${labCounts.l})`:""}</span>
            <span className="bg-emerald-500 text-white px-2.5 py-1 rounded-full flex items-center gap-1">✅ طبيعي {labCounts?.n ? `(${labCounts.n})`:""}</span>
          </div>

          {visionLab.summary && <div className="text-xs text-white/60 mt-2 bg-black/20 rounded-lg px-3 py-2 border border-white/5 leading-relaxed">{visionLab.summary}</div>}
          {visionLab.warnings && (visionLab as any).warnings?.length > 0 && (
            <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 mt-2">⚠️ {(visionLab as any).warnings.join(" · ")}</div>
          )}

          <div className="mt-3 overflow-hidden rounded-xl border-2 border-white/15 shadow-xl">
            <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="bg-gradient-to-r from-violet-600/40 to-cyan-500/30 text-white">
                <th className="px-3 py-2.5 text-right">التحليل</th><th className="px-3 py-2.5 text-center">القيمة</th><th className="px-3 py-2.5 text-center">الوحدة</th><th className="px-3 py-2.5">الطبيعي</th><th className="px-3 py-2.5 text-center">الحالة</th></tr></thead>
              <tbody>
                {visionLab.extractedLabs.map((l:any,i:number)=>{
                  const st=flagStyle(l.flag);
                  const isAbnormal = !/طبيعي|normal/i.test(l.flag);
                  const isLowConf = l.confidence === "منخفض";
                  return (
                  <tr key={i} className={`${st.row} transition-all ${isAbnormal ? "font-medium" : ""} ${isLowConf ? "opacity-80" : ""} ${i%2===0 ? "bg-white/[0.02]" : ""}`}>
                    <td className="px-3 py-3 font-black text-white text-[13px]">{l.test} {l.arabicName && <span className="text-white/45 text-[11px] font-normal">({l.arabicName})</span>} {isLowConf && <span title="ثقة منخفضة - راجع الرقم" className="text-amber-300 text-[10px]">⚠️</span>}</td>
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

          {labCounts && labCounts.abnormal>0 && (
            <div className="mt-3 bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2.5 flex gap-2 items-start">
              <span className="text-lg leading-none">🚨</span>
              <div className="text-xs leading-relaxed">
                <span className="font-black text-red-300">تنبيه:</span> <span className="text-white/80">فيه {labCounts.abnormal} تحليل خارج الطبيعي — {labCounts.c>0 ? `${labCounts.c} حرج `: ""}{labCounts.h>0?`${labCounts.h} مرتفع `: ""}{labCounts.l>0?`${labCounts.l} منخفض`: ""} — راجع الطبيب فوراً.</span>
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-3">
            <button onClick={()=>{ const txt=visionLab.extractedLabs.map((l:any)=>`${l.test}: ${l.value} ${l.unit ?? ""} (طبيعي: ${l.reference ?? "—"}) [${l.flag}]`).join("\n"); onChange(txt); }} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-black py-3 rounded-xl transition shadow-lg">📋 انسخ كجدول للتحليل</button>
            {visionLab.correctedText && <button onClick={()=>onChange(visionLab.correctedText)} className="text-xs bg-white/10 border border-white/10 px-4 py-2 rounded-full hover:bg-white/15">✨ النص الكامل</button>}
          </div>
          <div className="text-[11px] text-white/30 mt-2 text-center">💡 راجع الأرقام العشرية (النقطة) قبل الإرسال — اضغط على الحقل للتعديل</div>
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
        <div className="flex items-center justify-between mb-1"><label className="text-xs font-bold text-white/70">📝 النص (عدّله قبل التحليل — تأكد من النقطة العشرية):</label><span className="text-[11px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-white/40">{value.length} حرف</span></div>
        <textarea value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} rows={5} className="input-field font-mono text-sm leading-relaxed" />
        {isLab && value && <div className="text-[11px] text-cyan-300/60 mt-1">💡 نصيحة: تأكد أن الأرقام مثل 12.5 مكتوبة بنقطة وليس 125</div>}
      </div>
      <div className="flex gap-2 mt-2 flex-wrap">
        <button type="button" onClick={async()=>{ try{ const t=await navigator.clipboard.readText(); if(t) onChange(t);}catch{} }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">📋 لصق</button>
        <button type="button" onClick={async()=>{ if(!value.trim()) return; setPredictBusy(true); try{ const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:value, type: mode})}); const j=await r.json(); if(j.parsed){ if(isLab) setVisionLab(j.parsed); else setVisionRx(j.parsed); if(j.parsed.correctedText) onChange(j.parsed.correctedText); } }catch{} finally{setPredictBusy(false);} }} disabled={!value.trim()||predictBusy} className="text-xs bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full hover:bg-violet-500/25 disabled:opacity-40">🤖 تصحيح الأرقام</button>
        {value && <button type="button" onClick={()=>{ onChange(""); setPreview(null); setOcrStatus(""); setVisionRx(null); setVisionLab(null); setEngine(null); setQuality(null); onLabData?.(null); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">🗑️ مسح</button>}
      </div>
    </div>
  );
}
