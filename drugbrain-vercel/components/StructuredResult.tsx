"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

type Section = { title: string; icon: string; body: string; variant: "default"|"danger"|"warning"|"success"|"info" };

function getVariant(title:string): Section["variant"] {
  const t = title.toLowerCase();
  if (t.includes("موانع") || t.includes("خطر") || t.includes("تحذير") || t.includes("ممنوع") || t.includes("خطر عالي")) return "danger";
  if (t.includes("تفاعل") || t.includes("تعارض") || t.includes("تنبيه") || t.includes("احتياط")) return "warning";
  if (t.includes("نصيحة") || t.includes("تعليمات") || t.includes("مصدر") || t.includes("توصية")) return "success";
  if (t.includes("جرعة") || t.includes("تحليل") || t.includes("نتيجة") || t.includes("خلاصة")) return "info";
  return "default";
}

function parseSections(text:string): Section[] {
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

// Rich table components
function TableWrapper({children}:any){
  return (
    <div className="overflow-x-auto -mx-1 rounded-xl border border-white/10 shadow-lg">
      <table className="!mt-0 !border-0 !rounded-none !shadow-none !bg-transparent w-full">{children}</table>
    </div>
  );
}

export default function StructuredResult({ text, warning, title, patientBadge }: { text:string; warning:boolean; title?:string; patientBadge?:string }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const sections = parseSections(text);
  const hasStructured = sections.length > 1 || (sections.length===1 && sections[0].title !== "📌 ملخص");

  function copyAll(){ navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),1400); }

  return (
    <div className={`animate-fadeIn mt-4 overflow-hidden rounded-2xl border ${warning ? "border-red-500/30 bg-red-500/[0.04]" : "border-white/10 bg-white/[0.03]"} backdrop-blur-xl shadow-xl`}>
      <div className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${warning ? "border-red-500/20 bg-red-500/10" : "border-white/5 bg-white/[0.02]"}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full ${warning ? "bg-red-400 animate-pulse shadow-[0_0_8px_rgba(248,113,113,0.6)]" : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"}`} />
          <h3 className={`font-black text-sm sm:text-[15px] truncate ${warning ? "text-red-300" : "text-white"}`}>{title ?? "📄 النتيجة"}</h3>
          {warning && <span className="text-[10px] bg-red-500 text-white px-2.5 py-1 rounded-full font-black animate-pulse">تنبيه مهم</span>}
        </div>
        <div className="flex items-center gap-1.5">
          {patientBadge && <span className="hidden lg:inline text-[11px] bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2.5 py-1 rounded-full">{patientBadge}</span>}
          <button onClick={copyAll} className="text-xs bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-1.5 rounded-full transition font-medium">{copied ? "✅ تم النسخ" : "📋 نسخ"}</button>
          <button onClick={()=>window.print()} className="hidden sm:inline text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">🖨️ طباعة</button>
        </div>
      </div>

      {patientBadge && <div className="lg:hidden px-4 py-2.5 text-[11px] text-violet-300 bg-violet-500/10 border-b border-violet-500/15 flex items-center gap-2">👤 {patientBadge}</div>}

      <div className="p-3 sm:p-4 space-y-3">
        {hasStructured ? sections.map((sec, idx) => {
          const isOpen = expanded[idx] !== false; // default open
          return (
            <div key={idx} className={`rounded-xl border overflow-hidden ${VARIANT_STYLES[sec.variant]} transition-all`}>
              <button onClick={()=>setExpanded(e=> ({...e, [idx]: !isOpen}))} className="w-full flex items-center gap-2 px-3 sm:px-4 py-3 text-right hover:bg-white/[0.03] transition">
                <span className="text-lg">{sec.icon}</span>
                <span className={`font-black text-sm flex-1 ${VARIANT_TITLE[sec.variant]}`}>{sec.title.replace(/^[\p{Emoji}\uFE0F\s]+/u,"")}</span>
                {sec.variant==="danger" && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold hidden sm:inline">مهم</span>}
                <span className={`text-white/30 text-xs transition-transform ${isOpen ? "rotate-180" : ""}`}>▼</span>
              </button>
              {isOpen && (
                <div className="px-3 sm:px-4 pb-3 sm:pb-4 border-t border-white/5">
                  <div className="prose-dark prose-sm pt-2">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: TableWrapper as any,
                        a: ({children, href}:any) => <a href={href} target="_blank" rel="noopener" className="text-violet-300 underline hover:text-violet-200">{children}</a>,
                      }}
                    >{sec.body}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="prose-dark"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{table: TableWrapper as any}}>{text}</ReactMarkdown></div>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-5 py-3 border-t border-white/5 bg-black/20 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-white/35 leading-relaxed">⚠️ معلومات تعليمية فقط — راجع صيدلي/طبيب قبل أي قرار · <b className="text-white/50">DrugBrain OS</b> · مصدر: الكتب + Groq</span>
        <span className="text-[11px] text-white/25 hidden sm:inline">{new Date().toLocaleDateString('ar-EG')} · {new Date().toLocaleTimeString('ar-EG',{hour:'2-digit', minute:'2-digit'})}</span>
      </div>
    </div>
  );
}

export function SkeletonPro(){
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3 backdrop-blur">
      <div className="flex gap-2"><div className="skeleton h-4 w-36 rounded-full" /><div className="skeleton h-4 w-20 rounded-full mr-auto" /></div>
      <div className="skeleton h-20 w-full rounded-xl" />
      <div className="skeleton h-28 w-full rounded-xl" />
      <div className="skeleton h-16 w-full rounded-xl" />
      <div className="text-center text-xs text-white/20 pt-1">⏳ جاري التنظيم...</div>
    </div>
  );
}
