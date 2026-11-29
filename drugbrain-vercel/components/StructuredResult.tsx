"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

type Section = { title: string; icon: string; body: string; variant: "default"|"danger"|"warning"|"success"|"info" };

function getVariant(title:string): Section["variant"] {
  const t = title.toLowerCase();
  if (t.includes("موانع") || t.includes("خطر عالي") || t.includes("ممنوع") || t.includes("لا يُعطى") || t.includes("احتياط عالي")) return "danger";
  if (t.includes("خطر") || t.includes("تحذير") || t.includes("تنبيه") || t.includes("تفاعل") || t.includes("تعارض") || t.includes("احتياط") || t.includes("غير طبيعي")) return "warning";
  if (t.includes("توصية") || t.includes("تعليمات") || t.includes("مصدر") || t.includes("خطوات") || t.includes("نصيحة")) return "success";
  if (t.includes("جرعة") || t.includes("تحليل") || t.includes("نتيجة") || t.includes("مستخرج") || t.includes("خلاصة")) return "info";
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
        if (body) sections.push({ title: "ملخص", bodyLines: headerless });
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
    if (body) sections.push({ title: "النتيجة", bodyLines: headerless });
  }
  return sections.map(s => {
    const body = s.bodyLines.join("\n").trim();
    const iconMatch = s.title.match(/^([\p{Emoji}\uFE0F]+)/u);
    const icon = iconMatch ? iconMatch[1] : "•";
    return { title: s.title, icon, body, variant: getVariant(s.title) };
  }).filter(s=> s.body.length>0 || s.title.length>0);
}

const VARIANT_STYLES: Record<Section["variant"], string> = {
  default: "border-white/[0.07] bg-white/[0.03]",
  danger: "border-red-500/30 bg-red-500/[0.07] shadow-[0_0_0_1px_rgba(239,68,68,0.12)_inset,0_8px_24px_rgba(239,68,68,0.10)]",
  warning: "border-amber-500/25 bg-amber-500/[0.06] shadow-[0_0_0_1px_rgba(245,158,11,0.1)_inset]",
  success: "border-emerald-500/15 bg-emerald-500/[0.04]",
  info: "border-violet-500/15 bg-violet-500/[0.04]",
};
const VARIANT_ACCENT: Record<Section["variant"], string> = {
  default: "bg-white/10",
  danger: "bg-red-500",
  warning: "bg-amber-500",
  success: "bg-emerald-500",
  info: "bg-violet-500",
};
const VARIANT_TITLE: Record<Section["variant"], string> = {
  default: "text-white",
  danger: "text-red-200",
  warning: "text-amber-200",
  success: "text-emerald-200",
  info: "text-violet-200",
};

function flagOfCell(text: string) {
  const t = (text||"").toString().trim();
  if (/حرج|حرجة|خطر عالي|critical|severe/i.test(t) || t.includes("حرج")) return "critical";
  if (/مرتفع|عالي|مرتفعة|high|elevated|above/i.test(t)) return "high";
  if (/منخفض|واطي|منخفضة|low|decreased|below/i.test(t)) return "low";
  if (/طبيعي|normal/i.test(t)) return "normal";
  if (/ممنوع|تحذير|contraindicated/i.test(t.toLowerCase())) return "critical";
  return null;
}
function cellText(children:any): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(cellText).join("");
  if (children?.props?.children) return cellText(children.props.children);
  return String(children ?? "");
}
function HighlightTd({ children, isHeader }: { children: any; isHeader?: boolean }) {
  const txt = cellText(children);
  const flag = flagOfCell(txt);
  if (isHeader) return <th className="px-3.5 py-3 text-right font-extrabold text-[11px] tracking-wide uppercase whitespace-nowrap">{children}</th>;
  let cls = "px-3.5 py-3 text-right border-b border-white/[0.06] text-[13px] leading-5 ";
  if (flag === "critical") cls += " bg-red-500/14 text-red-100 font-extrabold border-r-[3px] border-r-red-500";
  else if (flag === "high") cls += " bg-red-500/9 text-red-100 font-bold border-r-[3px] border-r-red-400";
  else if (flag === "low") cls += " bg-amber-500/10 text-amber-100 font-bold border-r-[3px] border-r-amber-400";
  else if (flag === "normal") cls += " bg-emerald-500/8 text-emerald-100 font-semibold border-r-[3px] border-r-emerald-500/50";
  else cls += " text-white/80";
  const isFlagCell = !!flag && txt.length < 18;
  if (isFlagCell) {
    const pill =
      flag === "critical" ? "bg-red-500 text-white shadow-md" :
      flag === "high" ? "bg-red-500/90 text-white" :
      flag === "low" ? "bg-amber-400 text-zinc-900" :
      "bg-emerald-500 text-white";
    return <td className={cls}><span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide ${pill}`}>{flag==="critical"?"●":flag==="high"?"▲":flag==="low"?"▼":"✓"} {txt}</span></td>;
  }
  return <td className={cls}>{children}</td>;
}
function TableWrapper({children}:any){
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.25)] my-4 -mx-1">
      <table className="!mt-0 !border-0 !rounded-none !shadow-none !bg-transparent w-full">{children}</table>
    </div>
  );
}
function countFlags(text:string){
  const highs=(text.match(/مرتفع|عالي|high/gi)||[]).length;
  const lows=(text.match(/منخفض|low/gi)||[]).length;
  const crit=(text.match(/حرج|خطر|critical|severe/gi)||[]).length;
  return highs+lows+crit;
}

export default function StructuredResult({ text, warning, title, patientBadge }: { text:string; warning:boolean; title?:string; patientBadge?:string }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const sections = parseSections(text);
  const hasStructured = sections.length > 1 || (sections.length===1 && sections[0].title !== "ملخص");
  const totalFlags = countFlags(text);

  function copyAll(){ navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),1400); }

  return (
    <div className={`animate-fadeIn mt-5 overflow-hidden rounded-[16px] border backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.35)] ${warning ? "border-red-500/30 bg-red-500/[0.04]" : "border-white/[0.07] bg-white/[0.025]"}`}>
      {/* header */}
      <div className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b ${warning ? "border-red-500/20 bg-gradient-to-l from-red-500/10 to-transparent" : "border-white/[0.06] bg-white/[0.02]"}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className={`w-2 h-2 rounded-full ${warning ? "bg-red-400 animate-pulse shadow-[0_0_10px_rgba(248,113,113,0.7)]" : "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"}`} />
          <h3 className={`font-black text-[13.5px] tracking-tight truncate ${warning ? "text-red-200" : "text-white"}`}>{title ?? "النتيجة"}</h3>
          {warning && <span className="text-[10px] font-black tracking-wide bg-red-500 text-white px-2 py-0.5 rounded-full">تنبيه</span>}
          {totalFlags>0 && <span className={`text-[11px] font-black px-2.5 py-1 rounded-full border ${warning ? "bg-red-500 text-white border-red-400" : "bg-amber-400 text-zinc-900 border-amber-300"}`}>{totalFlags} غير طبيعي</span>}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {patientBadge && <span className="hidden xl:inline text-[11px] font-medium bg-violet-500/10 text-violet-300 border border-violet-500/15 px-2.5 py-1 rounded-full max-w-[280px] truncate">{patientBadge}</span>}
          <button onClick={copyAll} className="text-xs font-semibold bg-white/[0.07] hover:bg-white/[0.10] border border-white/10 px-3 py-1.5 rounded-full transition">{copied ? "✓ تم النسخ" : "نسخ"}</button>
          <button onClick={()=>window.print()} className="hidden sm:inline text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3 py-1.5 rounded-full">طباعة</button>
        </div>
      </div>

      {patientBadge && <div className="xl:hidden px-5 py-2.5 text-[11px] font-medium text-violet-300 bg-violet-500/8 border-b border-violet-500/10">👤 {patientBadge}</div>}

      {totalFlags>0 && (
        <div className="mx-4 mt-4 flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 bg-red-500 text-white px-2.5 py-1 rounded-full">● مرتفع / حرج</span>
          <span className="inline-flex items-center gap-1.5 bg-amber-400 text-zinc-900 px-2.5 py-1 rounded-full">● منخفض</span>
          <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white px-2.5 py-1 rounded-full">✓ طبيعي</span>
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-3">
        {hasStructured ? sections.map((sec, idx) => {
          const isOpen = expanded[idx] !== false;
          const secHasProblem = /مرتفع|منخفض|حرج|خطر|تحذير|ممنوع|غير طبيعي/i.test(sec.body);
          return (
            <div key={idx} className={`rounded-xl border overflow-hidden transition ${VARIANT_STYLES[sec.variant]}`}>
              <button onClick={()=>setExpanded(e=> ({...e, [idx]: !isOpen}))} className={`w-full flex items-center gap-2.5 px-4 py-3.5 text-right hover:bg-white/[0.02] transition ${secHasProblem && sec.variant==="default" ? "bg-red-500/[0.04]" : ""}`}>
                <span className={`w-1 self-stretch rounded-full ${VARIANT_ACCENT[sec.variant]} ${secHasProblem ? "opacity-100" : "opacity-60"}`} />
                <span className="text-[13px] opacity-70">{sec.icon}</span>
                <span className={`font-black text-[13.5px] flex-1 tracking-tight ${VARIANT_TITLE[sec.variant]}`}>{sec.title.replace(/^[\p{Emoji}\uFE0F\s]+/u,"")}</span>
                {secHasProblem && <span className="text-[10px] font-black bg-red-500 text-white px-2 py-0.5 rounded-full">غير طبيعي</span>}
                {sec.variant==="danger" && !secHasProblem && <span className="text-[10px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full hidden sm:inline">مهم</span>}
                <span className="w-6 h-6 grid place-items-center rounded-full bg-white/5 border border-white/10 text-white/40 text-[11px]">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && (
                <div className="px-4 sm:px-5 pb-4 border-t border-white/[0.06]">
                  <div className="prose-dark pt-3">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: TableWrapper as any,
                        thead: ({children}:any) => <thead className="bg-violet-600/15 text-violet-100">{children}</thead>,
                        th: ({children}:any) => <HighlightTd isHeader>{children}</HighlightTd>,
                        td: ({children}:any) => <HighlightTd>{children}</HighlightTd>,
                        tr: ({children}:any) => {
                          const rowText = cellText(children);
                          const f = flagOfCell(rowText);
                          const rowCls = f==="critical" ? "bg-red-500/8 border-r-[3px] border-r-red-500" : f==="high" ? "bg-red-500/5 border-r-[3px] border-r-red-400" : f==="low" ? "bg-amber-500/7 border-r-[3px] border-r-amber-400" : "hover:bg-white/[0.02]";
                          return <tr className={rowCls + " transition-colors"}>{children}</tr>;
                        },
                        a: ({children, href}:any) => <a href={href} target="_blank" rel="noopener">{children}</a>,
                      }}
                    >{sec.body}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <div className="prose-dark"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{table: TableWrapper as any, th: ({children}:any)=><HighlightTd isHeader>{children}</HighlightTd>, td: ({children}:any)=><HighlightTd>{children}</HighlightTd>}}>{text}</ReactMarkdown></div>
          </div>
        )}
      </div>

      <div className="px-5 py-3 border-t border-white/[0.06] bg-black/15 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] leading-relaxed text-white/35">معلومات تعليمية فقط — لا تغني عن صيدلي/طبيب · <b className="text-white/50">DrugBrain OS</b> · Mosby + Groq</span>
        <span className="text-[11px] font-mono text-white/25 hidden sm:inline">{new Date().toLocaleDateString('ar-EG')} · {new Date().toLocaleTimeString('ar-EG',{hour:'2-digit', minute:'2-digit'})}</span>
      </div>
    </div>
  );
}

export function SkeletonPro(){
  return (
    <div className="mt-5 rounded-[16px] border border-white/10 bg-white/[0.03] p-5 space-y-3 backdrop-blur">
      <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" /><div className="skeleton h-3.5 w-40 rounded-full" /><div className="skeleton h-6 w-20 rounded-full mr-auto" /></div>
      <div className="skeleton h-[88px] w-full rounded-xl" />
      <div className="skeleton h-[120px] w-full rounded-xl" />
      <div className="skeleton h-[88px] w-full rounded-xl" />
      <div className="text-center text-xs text-white/30 pt-1">يتم تنظيم الإجابة بشكل احترافي…</div>
    </div>
  );
}
