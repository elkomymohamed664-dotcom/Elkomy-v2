"use client";

import { useRef, useState } from "react";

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
  const [ocrStatus, setOcrStatus] = useState<string>("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    setOcrBusy(true);
    setOcrProgress(0);
    setOcrStatus("⏳ جاري تحميل محرك OCR...");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng+ara", 1, {
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setOcrProgress(Math.round(m.progress * 100));
            setOcrStatus(`🔍 جاري قراءة الصورة... ${Math.round(m.progress * 100)}%`);
          }
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const text = (data.text || "").trim();
      if (text) {
        onChange(text);
        setOcrStatus("✅ تمت القراءة — راجع النص تحت وعدّله لو محتاج");
      } else {
        setOcrStatus("⚠️ مقدرش يقرأ نص من الصورة — اكتب النص يدوياً تحت");
      }
    } catch (e: any) {
      setOcrStatus(`❌ خطأ OCR: ${e?.message ?? e} — اكتب النص يدوياً`);
    } finally {
      setOcrBusy(false);
    }
  }

  return (
    <div className="mb-4">
      <label className="block text-sm font-bold mb-2">{label}</label>

      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-purple-500/50 rounded-xl p-5 text-center cursor-pointer hover:border-purple-400 transition bg-white/5"
      >
        <div className="text-3xl mb-1">📸</div>
        <div className="text-sm">اضغط لرفع صورة الروشتة / التحليل</div>
        <div className="text-xs text-gray-400 mt-1">JPG / PNG — القراءة بتتم في متصفحك (Tesseract OCR)</div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {preview && (
        <div className="mt-3">
          <img src={preview} alt="معاينة" className="max-h-48 rounded-lg border border-white/10" />
        </div>
      )}

      {ocrBusy && (
        <div className="mt-3">
          <div className="text-sm mb-1">{ocrStatus}</div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-gradient-to-l from-purple-600 to-pink-600 h-2 rounded-full transition-all"
              style={{ width: `${ocrProgress}%` }}
            />
          </div>
        </div>
      )}
      {!ocrBusy && ocrStatus && <div className="text-sm mt-2">{ocrStatus}</div>}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={5}
        className="w-full bg-white/10 rounded-lg px-3 py-3 mt-3"
      />
    </div>
  );
}
