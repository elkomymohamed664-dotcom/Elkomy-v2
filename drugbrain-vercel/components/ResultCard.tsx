"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

export default function ResultCard({ text, warning, title }: { text: string; warning: boolean; title?: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className={`animate-fadeIn ${warning ? "glass-card-warning" : "glass-card"} p-5 sm:p-6 mt-4`}>
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        {title && <h3 className={`font-black text-base ${warning ? "text-red-400" : "text-violet-300"}`}>{warning ? "⚠️ " : ""}{title}</h3>}
        <div className="flex gap-2 mr-auto">
          <button onClick={copy} className="text-xs bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-1.5 rounded-full transition">
            {copied ? "✅ تم النسخ" : "📋 نسخ"}
          </button>
          <button onClick={() => window.print()} className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition hidden sm:block">🖨️ طباعة</button>
        </div>
      </div>
      <div className="prose-dark">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
      <div className="mt-4 pt-3 border-t border-white/5 text-[11px] text-white/35">⚠️ معلومات تعليمية — راجع صيدلي/طبيب قبل أي قرار</div>
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="glass-card p-6 mt-4">
      <div className="skeleton h-5 w-40 mb-4" />
      <div className="space-y-3">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-[92%]" />
        <div className="skeleton h-4 w-[85%]" />
        <div className="skeleton h-24 w-full mt-3" />
      </div>
    </div>
  );
}
