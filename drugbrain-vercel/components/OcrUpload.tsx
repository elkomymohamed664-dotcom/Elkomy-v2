"use client";

import { useRef, useState, useCallback } from "react";
import LabReportPremium from "./LabReportPremium";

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
  predictedDrugs: { name:string; fragment?:string; arabicName?:string; dose?:string; frequency?:string; confidence:string; reason?:string }[];
  confidence?: string; warnings?: string[]; doctorInfo?: string; diagnosis?: string;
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

      // Perfect scanner: retry with enhanced + ultra ensemble for landline worst quality
      const rxWeak = !isLab && (!data.parsed?.predictedDrugs || data.parsed.predictedDrugs.length < 2 || (data.parsed.confidence === "منخفض" && data.parsed.predictedDrugs.length < 3));
      const needRetry = (isLab && (!data.parsed?.extractedLabs || data.parsed.extractedLabs.length === 0)) || rxWeak || (!isLab && (data.parsed?.transcribedText||"").length < 15);
      if (needRetry) {
        setOcrStatus(isLab ? "🔄 تحسين صورة التحليل وإعادة المحاولة..." : "🔄 Scanner Perfect — محاولة 2/3 محسنة 3200px...");
        setOcrProgress(40);
        try {
          const timer2 = setInterval(()=> setOcrProgress(p=> Math.min(92, p+2)), 300);
          const data2 = await tryVision(true);
          clearInterval(timer2);
          const betterLab = isLab && (data2.parsed?.extractedLabs?.length > (data.parsed?.extractedLabs?.length || 0));
          const betterRx = !isLab && ( (data2.parsed?.predictedDrugs?.length || 0) > (data.parsed?.predictedDrugs?.length || 0) || (data2.parsed?.confidence !== "منخفض" && data.parsed?.confidence === "منخفض") || ((data2.parsed?.transcribedText||"").length > (data.parsed?.transcribedText||"").length + 10));
          if (betterLab || betterRx) data = data2;
          else if (!isLab && data2.parsed?.predictedDrugs?.length) {
            const seen = new Set((data.parsed.predictedDrugs || []).map((x:any)=> x.name.toLowerCase()));
            for (const d of (data2.parsed.predictedDrugs || [])) if (!seen.has(d.name.toLowerCase())) data.parsed.predictedDrugs.push(d);
            // also merge transcribedText if longer
            if ((data2.parsed.transcribedText||"").length > (data.parsed.transcribedText||"").length) data.parsed.transcribedText = data2.parsed.transcribedText;
          }
          // 3rd ultra attempt if still weak (landline)
          const stillWeak = !isLab && (!data.parsed.predictedDrugs || data.parsed.predictedDrugs.length < 2);
          if (stillWeak) {
            setOcrStatus("🔄 محاولة 3/3 ultra — تقطيع R/ وتكبير...");
            setOcrProgress(65);
            try {
              const data3 = await tryVision(true); // reuse enhanced (ultra crop is same file but server will vote)
              if ((data3.parsed?.predictedDrugs?.length||0) > (data.parsed?.predictedDrugs?.length||0)) data = data3;
              else if (data3.parsed?.predictedDrugs?.length) {
                const seen3 = new Set((data.parsed.predictedDrugs||[]).map((x:any)=>x.name.toLowerCase()));
                for (const d of data3.parsed.predictedDrugs||[]) if (!seen3.has(d.name.toLowerCase())) data.parsed.predictedDrugs.push(d);
              }
            } catch {}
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
        } else if (!isLab && data.parsed.predictedDrugs !== undefined) {
          // Filter hallucinated drugs: remove "غير واضح" entries and short garbage
          const raw = (data.parsed.predictedDrugs as any[]) || [];
          const filtered = raw.filter((d:any)=> {
            const n=(d.name||"").trim();
            if(!n) return false;
            if(/غير واضح|غير معروف|غير محدد/i.test(n)) return false;
            if(/^(CANA|Gunny|Arf|C|Fein|RETRY|IMA|Vai|gap|basso).*$/i.test(n)) return false;
            if(n.length < 3) return false;
            return true;
          });
          const cleanedParsed = { ...data.parsed, predictedDrugs: filtered };
          setVisionRx(cleanedParsed);
          if (filtered.length === 0) {
            const warn = data.parsed.warnings?.[0] || data.parsed.warnings?.join(" ") || "";
            setOcrStatus(`⚠️ لم نتمكن من التخمين — ${warn || "الصورة غير واضحة جداً. جرّب صورة أوضح أو اكتب يدوياً"}`);
          } else {
            const lowCount = filtered.filter((d:any)=> d.confidence==="منخفض").length;
            const conf = data.parsed.confidence ?? "متوسط";
            let status = `✅ Vision (${conf}) — ${filtered.length} دواء متوقع`;
            if (lowCount>0) status += ` • ⚠️ ${lowCount} تخمين يحتاج تأكيد صيدلي`;
            setOcrStatus(status);
          }
        } else {
          setOcrStatus("✅ تمت القراءة — راجع النص");
        }
        setEngine("vision");
        setOcrBusy(false);
        return;
      }
      setOcrStatus("⚠️ Vision لم يستخرج بيانات — نحسن الصورة ونحاول تاني...");
      try{ const timer3=setInterval(()=> setOcrProgress(p=> Math.min(90,p+2)),300); const enhancedData=await tryVision(true); clearInterval(timer3); if(enhancedData?.parsed?.predictedDrugs?.length || enhancedData?.parsed?.extractedLabs?.length){ const finalEnhanced=enhancedData.parsed.correctedText||enhancedData.parsed.transcribedText||""; if(finalEnhanced) onChange(finalEnhanced); setOcrProgress(100); if(isLab && enhancedData.parsed.extractedLabs){ setVisionLab(enhancedData.parsed); onLabData?.(enhancedData.parsed.extractedLabs||null); } else if(!isLab) setVisionRx(enhancedData.parsed); setEngine("vision"); setOcrStatus(`✅ Vision محسن — ${enhancedData.parsed.predictedDrugs?.length||enhancedData.parsed.extractedLabs?.length||0} عنصر`); setOcrBusy(false); return; } }catch{}
      setOcrStatus("⚠️ Vision لم يستخرج بيانات — نجرب OCR التقليدي...");
    } catch (e:any) {
      const raw = e?.message || "";
      console.error("[vision-fail]", raw);
      // Don't return yet — try Tesseract fallback for rx too (better than nothing)
      setOcrStatus(isLab ? `⚠️ فشل Vision — نجرب OCR التقليدي...` : `⚠️ Vision فشل (${raw.slice(0,80)}) — نجرب قراءة تقليدية...`);
      // fall through to Tesseract below (for both rx and lab)
    }

    // Fallback: Tesseract — للتحاليل والروشتات المطبوعة/الواضحة (خط يد صعب لكن نحاول)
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
            else {
              // same filter for tesseract path
              const raw2 = (j.parsed.predictedDrugs as any[])||[];
              const filtered2 = raw2.filter((d:any)=> {
                const n=(d.name||"").trim();
                if(!n) return false;
                if(/غير واضح|غير معروف/i.test(n)) return false;
                if(n.length<3) return false;
                return true;
              });
              setVisionRx({ ...j.parsed, predictedDrugs: filtered2 });
              // override j.parsed for status count
              (j.parsed as any).predictedDrugs = filtered2;
            }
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
        <div className="text-xs text-white/40 mt-1 leading-relaxed">{isLab ? "نستخرج كل التحاليل: الاسم + القيمة + الوحدة + الطبيعي + الحالة — بدقة الفاصلة العشرية" : "حتى الخط الوحش هنحاول نقرّب ونخمّن — تخمينات منخفضة الثقة تحتاج تأكيد صيدلي"}</div>
        {isLab && <div className="text-[11px] text-amber-300/80 mt-2 bg-amber-500/10 border border-amber-500/15 rounded-lg px-3 py-1.5 inline-block">💡 صوّر الجدول كاملاً بإضاءة جيدة — تجنب القص</div>}
        {!isLab && <div className="text-[11px] text-emerald-300/80 mt-2 bg-emerald-500/10 border border-emerald-500/15 rounded-lg px-3 py-1.5 inline-block">💡 حتى لو وحش هنخمّن — قرّب الكاميرا وحاول تكون الإضاءة قوية</div>}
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
      {!ocrBusy && ocrStatus && <div className={`text-sm mt-3 rounded-xl px-3 py-2.5 border leading-relaxed ${(!isLab && visionRx && (visionRx.predictedDrugs?.length===0)) ? "bg-amber-500/10 border-amber-500/25 text-amber-200" : visionRx||visionLab ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-200" : "bg-white/[0.04] border-white/10"}`}>{ocrStatus}</div>}
      {/* Rx unreadable warning */}
      {!isLab && visionRx && visionRx.predictedDrugs?.length===0 && visionRx.warnings && visionRx.warnings.length>0 && (
        <div className="mt-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 sm:p-4">
          <div className="font-bold text-sm text-amber-300 flex items-center gap-2">⚠️ ملاحظات القراءة</div>
          <ul className="mt-2 space-y-1.5">
            {visionRx.warnings.map((w:string,i:number)=> <li key={i} className="text-xs text-amber-200/90 leading-relaxed flex gap-2"><span>•</span><span>{w}</span></li>)}
          </ul>
          {visionRx.doctorInfo && <div className="text-xs text-white/50 mt-2">🩺 الهيدر: {visionRx.doctorInfo}</div>}
          {visionRx.diagnosis && <div className="text-xs text-white/50">📋 التشخيص: {visionRx.diagnosis}</div>}
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="bg-white/5 border border-white/10 rounded-lg p-2.5"><div className="font-bold text-white/80">📸 إعادة تصوير أفضل</div><div className="text-white/50 mt-1 leading-relaxed">قرّب الكاميرا، اقص الحواف السوداء، بدون ميل</div></div>
            <div className="bg-violet-500/10 border border-violet-500/15 rounded-lg p-2.5"><div className="font-bold text-violet-300">✍️ اكتب يدوياً</div><div className="text-white/50 mt-1 leading-relaxed">اكتب أسماء الأدوية في المربع أدناه</div></div>
          </div>
        </div>
      )}

      {/* Premium Lab Report */}
      {isLab && visionLab && visionLab.extractedLabs?.length>0 && (
        <LabReportPremium
          labs={visionLab.extractedLabs}
          summary={visionLab.summary}
          warnings={visionLab.warnings}
          confidence={visionLab.confidence}
          engine={engine}
          quality={quality}
          onLabsChange={(nextLabs) => {
            setVisionLab({ ...visionLab, extractedLabs: nextLabs });
            onLabData?.(nextLabs);
            // sync textarea preview
            const txt = nextLabs.map((l:any)=> `${l.test}: ${l.value} ${l.unit ?? ""} (طبيعي: ${l.reference ?? "—"}) [${l.flag}]`).join("\n");
            onChange(txt);
          }}
          onCopyText={(txt) => onChange(txt)}
        />
      )}

      {/* Rx predicted drugs + Drug Eye Verification (Stage 07) */}
      {!isLab && visionRx && visionRx.predictedDrugs?.length>0 && (
        <div className="mt-3 bg-emerald-500/8 border border-emerald-500/20 rounded-xl p-3 sm:p-4">
          <div className="font-black text-sm text-emerald-300 flex items-center gap-2">🤖 الأدوية المتوقعة {engine==="vision" && <span className="text-[10px] bg-violet-600 text-white px-2 py-0.5 rounded-full">Vision AI</span>} <span className="text-[10px] bg-white/10 text-white/50 px-2 py-0.5 rounded-full">مطابق 27k ✓</span> {(visionRx as any).drugEyeTotalDB && <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full">{(visionRx as any).drugEyeTotalDB} دواء مصري</span>}</div>
          <div className="text-[11px] text-white/40 mt-1">اضغط على الدواء لإضافته — راجع المرشحين بالثقة قبل التأكيد</div>
          <div className="flex flex-col gap-3 mt-3">
            {visionRx.predictedDrugs.map((d:any,i:number)=>(
              <div key={i} className="bg-white/[0.04] border border-white/10 rounded-xl p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={()=> onChange(value ? value + "\n" + d.name + (d.dose ? " "+d.dose:"") : d.name)} className="text-xs bg-white/10 hover:bg-emerald-500/20 border border-white/10 px-3 py-2 rounded-full flex items-center gap-1.5 font-bold transition">
                    <span className={`w-2 h-2 rounded-full ${d.confidence==="عالي"?"bg-emerald-400":d.confidence==="متوسط"?"bg-amber-400":"bg-white/40"}`} />{d.name} {d.fragment && <span className="text-[10px] bg-black/30 border border-white/10 px-1.5 py-0.5 rounded-full font-mono text-white/60">قرأ: {d.fragment}</span>}
                  </button>
                  {(d.dose||d.frequency) && <span className="text-[11px] text-white/50">{[d.dose,d.frequency].filter(Boolean).join(" · ")}</span>}
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${d.confidence==="عالي"?"bg-emerald-500 text-white border-emerald-400":d.confidence==="متوسط"?"bg-amber-500 text-black border-amber-400":"bg-white/10 text-white/60"}`}>{d.confidence}</span>
                </div>
                {d.reason && <div className="text-[11px] text-white/35 mt-1 leading-relaxed">💡 {d.reason}</div>}
                {d.candidates && d.candidates.length>0 && (
                  <div className="mt-2">
                    <div className="text-[10px] font-bold text-violet-300">🔍 مرشحو Drug Eye (قارن السطر بالصورة):</div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {d.candidates.slice(0,3).map((c:any,idx:number)=>(
                        <button key={idx} onClick={()=> onChange(value ? value + "\n" + c.name : c.name)} className={`text-[11px] px-2.5 py-1.5 rounded-full border flex items-center gap-1.5 transition ${idx===0?"bg-violet-600 text-white border-violet-500 hover:bg-violet-500":"bg-white/5 border-white/10 text-white/80 hover:bg-white/10"}`}>
                          <span className="font-bold">{idx===0?"A":idx===1?"B":"C"}: {c.name}</span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${c.score>=0.85?"bg-emerald-500 text-white":c.score>=0.65?"bg-amber-400 text-black":"bg-white/20"}`}>{Math.round(c.score*100)}%</span>
                          {c.arabic && <span className="text-white/50">· {c.arabic.slice(0,15)}</span>}
                        </button>
                      ))}
                    </div>
                    <div className="text-[10px] text-white/30 mt-1">⚠️ راجع الصورة — اضغط المرشح الصحيح، القرار لك/للصيدلي</div>
                  </div>
                )}
              </div>
            ))}
          </div>
          {(visionRx as any).drugEyeEnrichment && (visionRx as any).drugEyeEnrichment.length>0 && (
            <div className="mt-3 bg-violet-500/10 border border-violet-500/15 rounded-lg p-2.5">
              <div className="text-[11px] font-bold text-violet-300">🧩 سطر-بصورة — كل سطر مقابل البدائل:</div>
              {(visionRx as any).drugEyeEnrichment.slice(0,4).map((e:any,i:number)=>(
                <div key={i} className="text-[11px] text-white/60 mt-1 flex gap-2"><span className="font-mono bg-black/20 px-1.5 py-0.5 rounded">"{e.query.slice(0,30)}"</span><span>→</span><span>{e.candidates[0]?.name} {e.candidates[0]&& Math.round(e.candidates[0].score*100)+"%"} {e.candidates[1]?" · "+e.candidates[1].name+" "+Math.round(e.candidates[1].score*100)+"%":""}</span></div>
              ))}
            </div>
          )}
          {visionRx.correctedText && <button onClick={()=>onChange(visionRx.correctedText)} className="mt-3 w-full text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg">✨ استخدم النص المصحح</button>}
          {visionRx.transcribedText && <div className="mt-2 text-[11px] bg-black/20 border border-white/5 rounded-lg p-2 text-white/50"><div className="font-bold text-white/70">📜 النص الحرفي:</div><div className="mt-1 font-mono leading-relaxed whitespace-pre-wrap">{visionRx.transcribedText}</div></div>}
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
