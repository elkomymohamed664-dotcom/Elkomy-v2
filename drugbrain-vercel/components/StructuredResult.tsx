"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

type Section = { title: string; icon: string; body: string; variant: "default"|"danger"|"warning"|"success"|"info" };

const ICON_MAP: Record<string,string>  = {
  "💊":"💊","📋":"📋","💉":"💉","⚠️":"⚠️","🔄":"🔄","🤕":"🤕","💡":"💡","📚":"📚",
  "🩺":"🩺","🩸":"🩸","🧬":"🧬","📊":"📊","🚨":"🚨","✅":"✅","📌":"📌",
};

function getVariant(title:string): Section["variant"] {
  const t = title.toLowerCase();
  if (t.includes("موانع") || t.includes("خطر") || t.includes("تحذير") || t.includes("ممنوع")) return "danger";
  if (t.includes("تفاعل") || t.includes("تعارض") || t.includes("تنبيه")) return "warning";
  if (t.includes("نصيحة") || t.includes("تعليمات") || t.includes("مصدر")) return "success";
  if (t.includes("جرعة") || t.includes("تحليل") || t.includes("نتيجة")) return "info";
  return "default";
}

function parseSections(text:string): Section[] {
  // Try to split by markdown headings ## or ###
  // If no headings, fallback to whole text as one section
  const lines = text.split("\n");
  const sections: { title:string, bodyLines:string[] }[] = [];
  let current: {title:string, bodyLines:string[]} | null = null;
  let headerless: string[] = [];

  for (const line of lines) {
    const m = line.match(/^#{1,3}\s+(.+)/);
    if (m) {
      if (current) sections.push(current);
      else if (headerless.length) {
        const body = headerless.join("\n").trim();
        if (body) sections.push({ title: "📌 ملخص", bodyLines: headerless });
      }
      current = { title: m[1].trim(), bodyLines: [] };
      headerless = [];
    } else {
      if (current) current.bodyLines.push(line);
      else headerless.push(line);
    }
  }
  if (current) sections.push(current);
  else if (headerless.length) {
    const body = headerless.join("\n").trim();
    if (body) sections.push({ title: "📋 النتيجة", bodyLines: headerless });
  }

  return sections.map(s => {
    const body = s.bodyLines.join("\n").trim();
    // extract icon if title starts with emoji
    const iconMatch = s.title.match(/^([\p{Emoji}\uFE0F]+)/u);
    const icon = iconMatch ? iconMatch[1] : "📌";
    return { title: s.title, icon, body, variant: getVariant(s.title) };
  }).filter(s=> s.body.length>0 || s.title.length>0);
}

const VARIANT_STYLES: Record<Section["variant"], string> = {
  default: "border-white/10 bg-white/[0.04]",
  danger: "border-red-500/30 bg-red-500/[0.06]",
  warning: "border-amber-500/30 bg-amber-500/[0.07]",
  success: "border-emerald-500/25 bg-emerald-500/[0.06]",
  info: "border-violet-500/25 bg-violet-500/[0.07]",
};
const VARIANT_TITLE: Record<Section["variant"], string> = {
  default: "text-white",
  danger: "text-red-300",
  warning: "text-amber-300",
  success: "text-emerald-300",
  info: "text-violet-300",
};

export default function StructuredResult({ text, warning, title, patientBadge }: { text:string; warning:boolean; title?:string; patientBadge?:string }) {
  const [copied, setCopied] = useState(false);
  const sections = parseSections(text);
  const hasStructured = sections.length > 1 || (sections.length===1 && sections[0].title !== "📌 ملخص");

  function copyAll(){
    navigator.clipboard.writeText(text);
    setCopied(true); setTimeout(()=>setCopied(false),1400);
  }

  return (
    <div className={`animate-fadeIn mt-4 overflow-hidden rounded-2xl border ${warning ? "border-red-500/30 bg-red-500/[0.04]" : "border-white/10 bg-white/[0.03]"} backdrop-blur-xl`}>
      {/* Header bar */}
      <div className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${warning ? "border-red-500/20 bg-red-500/10" : "border-white/5 bg-white/[0.02]"}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full ${warning ? "bg-red-400 animate-pulse" : "bg-emerald-400"}`} />
          <h3 className={`font-black text-sm sm:text-[15px] truncate ${warning ? "text-red-300" : "text-white"}`}>{title ?? "📄 النتيجة"}</h3>
          {warning && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">تنبيه مهم</span>}
        </div>
        <div className="flex items-center gap-1.5">
          {patientBadge && <span className="hidden sm:inline text-[11px] bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2.5 py-1 rounded-full">{patientBadge}</span>}
          <button onClick={copyAll} className="text-xs bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-1.5 rounded-full transition">{copied ? "✅ تم النسخ" : "📋 نسخ"}</button>
          <button onClick={()=>window.print()} className="hidden sm:inline text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">🖨️ طباعة</button>
        </div>
      </div>

      {/* Patient strip */}
      {patientBadge && <div className="sm:hidden px-4 py-2 text-[11px] text-violet-300 bg-violet-500/10 border-b border-violet-500/15">{patientBadge}</div>}

      {/* Structured sections */}
      <div className="p-3 sm:p-4 space-y-3">
        {hasStructured ? (
          sections.map((sec, idx) => (
            <div key={idx} className={`rounded-xl border p-3 sm:p-4 ${VARIANT_STYLES[sec.variant]}`}>
              <div className={`font-black text-sm mb-2 flex items-center gap-2 ${VARIANT_TITLE[sec.variant]}`}>
                <span className="text-base">{sec.icon}</span> {sec.title.replace(/^[\p{Emoji}\uFE0F\s]+/u,"")}
                {sec.variant==="danger" && <span className="mr-auto text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full">مهم</span>}
              </div>
              <div className="prose-dark prose-sm">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({children}:any) => <div className="overflow-x-auto -mx-1"><table>{children}</table></div>,
                    th: ({children}:any) => <th>{children}</th>,
                    td: ({children, ...props}:any) => {
                      // For mobile card labels, we need header mapping — simplified: no data-label (kept clean)
                      return <td>{children}</td>;
                    },
                  }}
                >{sec.body}</ReactMarkdown>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="prose-dark"><ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown></div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 sm:px-5 py-3 border-t border-white/5 bg-black/20 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-white/35">⚠️ معلومات تعليمية فقط — راجع صيدلي/طبيب قبل أي قرار · DrugBrain OS</span>
        <span className="text-[11px] text-white/25">{new Date().toLocaleDateString('ar-EG')} · {new Date().toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'})}</span>
      </div>
    </div>
  );
}

export function SkeletonPro() {
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
      <div className="flex gap-2">
        <div className="skeleton h-4 w-32 rounded-full" />
        <div className="skeleton h-4 w-20 rounded-full ml-auto" />
      </div>
      <div className="skeleton h-20 w-full rounded-xl" />
      <div className="skeleton h-24 w-full rounded-xl" />
      <div className="skeleton h-16 w-full rounded-xl" />
    </div>
  );
}
