"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
}

export default function OcrUpload({ label, value, onChange, placeholder }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");

  const runOcr = useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setOcrBusy(true);
    setOcrProgress(0);
    setOcrStatus("⏳ جاري تحميل محرك OCR...");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker: any = await createWorker("eng+ara", 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setOcrProgress(Math.round((m.progress || 0) * 100));
            setOcrStatus(`🔍 جاري القراءة... ${Math.round((m.progress || 0) * 100)}%`);
          }
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const text = (data.text || "").trim();
      if (text) {
        onChange(text);
        setOcrStatus("✅ تمت القراءة — راجع النص وعدّله");
      } else setOcrStatus("⚠️ مفيش نص واضح — اكتب يدوياً");
    } catch (e: any) {
      setOcrStatus(`❌ ${e?.message ?? e}`);
    } finally { setOcrBusy(false); }
  }, [onChange]);

  function handleFile(f?: File) { if (f) runOcr(f); }

  return (
    <div className="mb-3">
      <label className="block text-sm font-bold mb-2">{label}</label>
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
        className="border-2 border-dashed border-violet-500/30 rounded-xl p-5 text-center cursor-pointer hover:border-violet-400 hover:bg-violet-500/[0.06] transition bg-white/[0.03]"
      >
        <div className="text-2xl mb-1">📸</div>
        <div className="text-sm font-medium">اضغط للرفع أو اسحب الصورة هنا</div>
        <div className="text-xs text-white/40 mt-1">يدعم الكاميرا · JPG/PNG · OCR في متصفحك</div>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
      </div>

      {preview && <img src={preview} alt="معاينة" className="mt-3 max-h-44 rounded-xl border border-white/10 mx-auto" />}

      {ocrBusy && (
        <div className="mt-3">
          <div className="text-sm mb-1.5">{ocrStatus}</div>
          <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-l from-violet-600 to-fuchsia-500 h-2 rounded-full transition-all" style={{ width: `${ocrProgress}%` }} />
          </div>
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className="text-sm mt-2 text-white/70">{ocrStatus}</div>}

      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} className="input-field mt-3" />

      <div className="flex gap-2 mt-2 flex-wrap">
        <button type="button" onClick={async () => { try { const t = await navigator.clipboard.readText(); if (t) onChange(t); } catch {} }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">📋 لصق من الحافظة</button>
        {value && <button type="button" onClick={() => { onChange(""); setPreview(null); setOcrStatus(""); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/10">🗑️ مسح</button>}
      </div>
    </div>
  );
}
