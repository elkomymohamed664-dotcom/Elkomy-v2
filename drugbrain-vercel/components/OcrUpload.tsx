"use client";

import { useRef, useState, useCallback } from "react";
import { preprocessImage } from "@/lib/ocr-preprocess";

interface Props {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
}

export default function OcrUpload({ label, value, onChange, placeholder }: Props) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const [corrected, setCorrected] = useState<null | { correctedText:string; predictedDrugs:any[] }>(null);
  const [predictBusy, setPredictBusy] = useState(false);

  const runOcr = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setOcrBusy(true);
    setOcrProgress(0);
    setOcrStatus("⏳ تحسين الصورة...");
    setCorrected(null);
    try {
      // 1) Preprocess image (contrast/grayscale/upscale) for handwriting
      const enhanced = await preprocessImage(file);
      setOcrStatus("⏳ جاري تحميل محرك OCR...");

      const { createWorker } = await import("tesseract.js");
      // PSM 6 = Assume uniform block of text (best for prescriptions)
      const worker: any = await createWorker("eng+ara", 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setOcrProgress(Math.round((m.progress || 0) * 100));
            setOcrStatus(`🔍 قراءة الخط... ${Math.round((m.progress||0)*100)}%`);
          } else if (m.status === "loading language") {
            setOcrStatus("⏳ تحميل اللغة...");
          }
        },
      });

      // Improve accuracy for prescriptions
      try {
        await worker.setParameters({
          tessedit_pageseg_mode: "6", // PSM 6
          tessedit_char_whitelist: undefined,
          preserve_interword_spaces: "1",
        });
      } catch {}

      const { data } = await worker.recognize(enhanced);
      await worker.terminate();
      const text = (data.text || "").trim();

      if (text && text.length > 3) {
        onChange(text);
        setOcrStatus(`✅ قراءة أولية (${Math.round(data.confidence ?? 0)}% ثقة) — جاري التوقع الذكي للأدوية...`);

        // 2) AI correction + drug prediction (Groq) — even if OCR is messy
        setPredictBusy(true);
        try {
          const res = await fetch("/api/ocr-correct", {
            method: "POST",
            headers: { "Content-Type":"application/json" },
            body: JSON.stringify({ text }),
          });
          const j = await res.json();
          if (j.parsed?.correctedText) {
            setCorrected(j.parsed);
            setOcrStatus(`✅ تم التصحيح الذكي — توقع ${j.parsed.predictedDrugs?.length ?? 0} أدوية (راجع تحت)`);
          } else {
            setOcrStatus("✅ تمت القراءة — راجع النص وعدّله");
          }
        } catch {
          setOcrStatus("✅ تمت القراءة — راجع النص وعدّله");
        } finally { setPredictBusy(false); }
      } else {
        setOcrStatus("⚠️ الخط غير واضح — اكتب يدوياً أو جرّب صورة أوضح (إضاءة جيدة، من غير ظل)");
      }
    } catch (e: any) {
      setOcrStatus(`❌ ${e?.message ?? e} — اكتب يدوياً`);
    } finally {
      setOcrBusy(false);
    }
  }, [onChange]);

  function handleFile(f?: File) { if (f) runOcr(f); }

  return (
    <div className="mb-3">
      <label className="block text-sm font-bold mb-2">{label}</label>

      {/* Upload area — two choices */}
      <div
        onDragOver={(e)=>e.preventDefault()}
        onDrop={(e)=>{ e.preventDefault(); const f=e.dataTransfer.files?.[0]; if(f) handleFile(f); }}
        className="border-2 border-dashed border-violet-500/25 rounded-2xl p-4 sm:p-5 text-center bg-white/[0.02] hover:bg-white/[0.04] transition"
      >
        <div className="text-2xl mb-1">📄</div>
        <div className="text-sm font-bold">ارفع صورة الروشتة</div>
        <div className="text-xs text-white/40 mt-1">يدعم الخط الوحش — حتى لو مش باين هنحاول نتوقع الدواء بالذكاء الاصطناعي</div>

        <div className="flex gap-2 justify-center mt-4 flex-wrap">
          <button
            type="button"
            onClick={()=>galleryRef.current?.click()}
            className="flex-1 sm:flex-none min-w-[140px] bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white font-bold px-5 py-3 rounded-xl shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2"
          >
            🖼️ اختر من المعرض
          </button>
          <button
            type="button"
            onClick={()=>cameraRef.current?.click()}
            className="flex-1 sm:flex-none min-w-[140px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl transition flex items-center justify-center gap-2"
          >
            📸 تصوير بالكاميرا
          </button>
        </div>

        <div className="text-[11px] text-white/25 mt-3">JPG / PNG / WEBP · اسحب وأفلت هنا أيضاً</div>

        {/* Hidden inputs: gallery (no capture) vs camera (capture) */}
        <input ref={galleryRef} type="file" accept="image/*,image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) handleFile(f); e.target.value=""; }} />
      </div>

      {preview && (
        <div className="mt-3 relative">
          <img src={preview} alt="معاينة" className="max-h-52 rounded-xl border border-white/10 mx-auto shadow-lg" />
          <button onClick={()=>{ setPreview(null); setOcrStatus(""); setCorrected(null); }} className="absolute top-2 left-1/2 -translate-x-1/2 text-xs bg-black/60 backdrop-blur px-3 py-1 rounded-full border border-white/10">✕ إزالة الصورة</button>
        </div>
      )}

      {ocrBusy && (
        <div className="mt-3 bg-violet-500/10 border border-violet-500/15 rounded-xl p-3">
          <div className="text-sm font-medium">{ocrStatus}</div>
          <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden mt-2">
            <div className="bg-gradient-to-l from-violet-600 to-fuchsia-500 h-2.5 rounded-full transition-all duration-300" style={{ width: `${ocrProgress}%` }} />
          </div>
          <div className="text-[11px] text-white/40 mt-1">نصيحة: صوّر في إضاءة قوية، خلّي الورقة مسطحة، وقرّب الكاميرا</div>
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className="text-sm mt-3 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2">{ocrStatus}</div>}

      {/* AI predicted drugs */}
      {corrected && corrected.predictedDrugs?.length>0 && (
        <div className="mt-3 bg-emerald-500/8 border border-emerald-500/20 rounded-xl p-3">
          <div className="font-black text-sm text-emerald-300">🤖 الأدوية المتوقعة بالذكاء الاصطناعي</div>
          <div className="text-xs text-white/50 mt-1">حتى لو الخط مش مقروء — توقعنا هذه الأدوية (اضغط لإضافتها للنص):</div>
          <div className="flex flex-wrap gap-2 mt-3">
            {corrected.predictedDrugs.map((d:any, i:number)=>(
              <button
                key={i}
                onClick={()=> onChange(value ? value + "\n" + d.name + (d.dose ? " " + d.dose : "") : d.name)}
                className="text-xs bg-white/10 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-500/30 px-3 py-2 rounded-full flex items-center gap-1.5 transition"
                title={d.reason}
              >
                <span className={`w-2 h-2 rounded-full ${d.confidence==="عالي" ? "bg-emerald-400" : d.confidence==="متوسط" ? "bg-amber-400" : "bg-white/40"}`} />
                <b>{d.name}</b>
                {d.dose && <span className="text-white/50">{d.dose}</span>}
              </button>
            ))}
          </div>
          {corrected.correctedText && (
            <button onClick={()=>onChange(corrected.correctedText)} className="mt-3 w-full text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl transition">
              ✨ استخدم النص المصحح كامل
            </button>
          )}
        </div>
      )}
      {predictBusy && <div className="text-xs text-violet-300 mt-2 animate-pulse">🤖 جاري التوقع الذكي للأدوية...</div>}

      <div className="mt-3">
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-white/70">📝 النص (قابل للتعديل قبل التحليل):</label>
          <span className="text-[11px] text-white/30">{value.length} حرف</span>
        </div>
        <textarea value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} rows={5} className="input-field font-mono text-sm leading-relaxed" />
      </div>

      <div className="flex gap-2 mt-2 flex-wrap">
        <button type="button" onClick={async()=>{ try{ const t=await navigator.clipboard.readText(); if(t) onChange(t); }catch{} }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">📋 لصق</button>
        <button type="button" onClick={async()=>{ if(!value) return; setPredictBusy(true); try{ const r=await fetch("/api/ocr-correct",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:value})}); const j=await r.json(); if(j.parsed) setCorrected(j.parsed); }catch{} finally{ setPredictBusy(false);} }} disabled={!value.trim() || predictBusy} className="text-xs bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full hover:bg-violet-500/25 disabled:opacity-40">🤖 توقع الأدوية</button>
        {value && <button type="button" onClick={()=>{ onChange(""); setPreview(null); setOcrStatus(""); setCorrected(null); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">🗑️ مسح</button>}
      </div>
    </div>
  );
}
