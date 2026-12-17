"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

type Section = { title: string; icon: string; body: string; variant: "default"|"danger"|"warning"|"success"|"info" };

function getVariant(title:string): Section["variant"] {
  const t = title.toLowerCase();
  if (t.includes("موانع") || t.includes("خطر") || t.includes("تحذير") || t.includes("ممنوع") || t.includes("خطر عالي") || t.includes("تنبيه") || t.includes("احتياط عالي")) return "danger";
  if (t.includes("تفاعل") || t.includes("تعارض") || t.includes("تنبيه") || t.includes("احتياط") || t.includes("مشكلة") || t.includes("غير طبيعي")) return "warning";
  if (t.includes("نصيحة") || t.includes("تعليمات") || t.includes("مصدر") || t.includes("توصية") || t.includes("خطوات")) return "success";
  if (t.includes("جرعة") || t.includes("تحليل") || t.includes("نتيجة") || t.includes("خلاصة") || t.includes("مستخرج")) return "info";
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
  danger: "border-red-500/40 bg-red-500/[0.08] shadow-[0_0_20px_rgba(239,68,68,0.12)]",
  warning: "border-amber-500/35 bg-amber-500/[0.08] shadow-[0_0_16px_rgba(245,158,11,0.1)]",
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

// helpers to detect problematic values
function flagOfCell(text: string) {
  const t = (text || "").toString().trim();
  const low = t.toLowerCase();
  if (/حرج|حرجة|خطر|خطر عالي|critical|severe/i.test(t) || t.includes("حرج")) return "critical";
  if (/مرتفع|عالي|مرتفعة|high|elevated|above/i.test(t)) return "high";
  if (/منخفض|واطي|منخفضة|low|decreased|below/i.test(t)) return "low";
  if (/طبيعي|normal/i.test(t)) return "normal";
  if (/ممنوع|خطر|تحذير|تفاعل خطير|contraindicated/i.test(low)) return "critical";
  return null;
}

function cellText(children: any): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(cellText).join("");
  if (children?.props?.children) return cellText(children.props.children);
  return String(children ?? "");
}

function HighlightTd({ children, isHeader }: { children: any; isHeader?: boolean }) {
  const txt = cellText(children);
  const flag = flagOfCell(txt);
  // header keeps default
  if (isHeader) return <th className="px-3 py-2.5 text-right font-black text-[11.5px] whitespace-nowrap">{children}</th>;

  // style map for flagged cells
  let cls = "px-3 py-2.5 text-right border-b border-white/[0.06] ";
  if (flag === "critical") cls += " bg-red-500/20 text-red-200 font-black border-r-2 border-r-red-500 shadow-[inset_0_0_12px_rgba(239,68,68,0.25)]";
  else if (flag === "high") cls += " bg-red-500/12 text-red-200 font-bold border-r-2 border-r-red-400";
  else if (flag === "low") cls += " bg-amber-500/14 text-amber-200 font-bold border-r-2 border-r-amber-400";
  else if (flag === "normal") cls += " bg-emerald-500/10 text-emerald-200";
  else cls += " text-white/85";

  // inline pill for الحالة column
  const isFlagCell = flag && txt.length < 18;
  if (isFlagCell) {
    const pill =
      flag === "critical" ? "bg-red-500 text-white shadow-lg shadow-red-500/30 animate-pulse" :
      flag === "high" ? "bg-red-500/90 text-white shadow-md" :
      flag === "low" ? "bg-amber-500 text-black shadow-md" :
      "bg-emerald-500 text-white";
    return (
      <td className={cls}>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide ${pill}`}>
          {flag === "critical" ? "🔴" : flag === "high" ? "🔺" : flag === "low" ? "🔻" : "✅"} {txt}
        </span>
      </td>
    );
  }
  return <td className={cls}>{children}</td>;
}

function TableWrapper({children}:any){
  // detect if table has abnormal rows to show legend
  return (
    <div className="overflow-x-auto -mx-1 rounded-xl border border-white/10 shadow-lg my-3">
      <table className="!mt-0 !border-0 !rounded-none !shadow-none !bg-transparent w-full text-[13px]">{children}</table>
    </div>
  );
}

function countFlags(text:string){
  const low=text;
  const highs=(low.match(/مرتفع|عالي|high/gi)||[]).length;
  const lows=(low.match(/منخفض|low/gi)||[]).length;
  const crit=(low.match(/حرج|خطر|critical|severe/gi)||[]).length;
  return highs+lows+crit;
}

export default function StructuredResult({ text, warning, title, patientBadge }: { text:string; warning:boolean; title?:string; patientBadge?:string }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const sections = parseSections(text);
  const hasStructured = sections.length > 1 || (sections.length===1 && sections[0].title !== "📌 ملخص");
  const totalFlags = countFlags(text);
  const isLabResult = /تحاليل|تفسير التحاليل|الملخص السريع|النتائج المستخرجة|Biochemistry|Blood sugar/i.test(text) || (title||"").includes("تحاليل") || (title||"").includes("🩸") || (title||"").includes("تفسير");

  function copyAll(){ navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),1400); }

  return (
    <div className={`animate-fadeIn mt-4 overflow-hidden rounded-2xl border ${warning ? "border-red-500/40 bg-red-500/[0.05]" : "border-white/10 bg-white/[0.03]"} backdrop-blur-xl shadow-xl`}>
      <div className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${warning ? "border-red-500/25 bg-gradient-to-l from-red-500/15 to-red-500/5" : "border-white/5 bg-white/[0.02]"}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full ${warning ? "bg-red-400 animate-pulse shadow-[0_0_10px_rgba(248,113,113,0.8)]" : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"}`} />
          <h3 className={`font-black text-sm sm:text-[15px] truncate ${warning ? "text-red-300" : "text-white"}`}>{title ?? "📄 النتيجة"}</h3>
          {warning && <span className="text-[10px] bg-red-500 text-white px-2.5 py-1 rounded-full font-black animate-pulse shadow-lg">تنبيه مهم</span>}
          {isLabResult && totalFlags>0 && <span className={`text-[11px] px-2.5 py-1 rounded-full font-black border ${warning ? "bg-red-500 text-white border-red-400" : "bg-amber-500 text-black border-amber-400"}`}>⚠️ {totalFlags} غير طبيعي</span>}
        </div>
        <div className="flex items-center gap-1.5">
          {patientBadge && <span className="hidden lg:inline text-[11px] bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2.5 py-1 rounded-full">{patientBadge}</span>}
          <button onClick={copyAll} className="text-xs bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-1.5 rounded-full transition font-medium">{copied ? "✅ تم النسخ" : "📋 نسخ"}</button>
          <button onClick={()=>window.print()} className="hidden sm:inline text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">🖨️ طباعة</button>
        </div>
      </div>

      {patientBadge && <div className="lg:hidden px-4 py-2.5 text-[11px] text-violet-300 bg-violet-500/10 border-b border-violet-500/15 flex items-center gap-2">👤 {patientBadge}</div>}

      {/* ultra-visible problem banner — lab only */}
      {totalFlags>0 && (()=>{ const isLabResult = /تحاليل|تفسير التحاليل|الملخص السريع|النتائج المستخرجة|Biochemistry|Blood sugar/i.test(text) || (title||"").includes("تحاليل") || (title||"").includes("🩸"); if(!isLabResult) return null; return (
        <div className={`mx-3 sm:mx-4 mt-4 rounded-2xl p-4 border-2 flex gap-4 items-center shadow-xl ${warning ? "bg-gradient-to-br from-red-600 to-rose-600 border-red-300 text-white" : "bg-gradient-to-br from-amber-400 to-yellow-400 border-amber-300 text-zinc-900"}`}>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${warning ? "bg-white text-red-600 shadow-lg animate-pulse" : "bg-zinc-900 text-amber-400 shadow"}`}>🚨</div>
          <div className="min-w-0 flex-1">
            <div className="font-black text-[15px] leading-none flex items-center gap-2 flex-wrap">
              <span>تم اكتشاف {totalFlags} تحليل غير طبيعي</span>
              <span className={`text-[11px] px-3 py-1 rounded-full font-black ${warning ? "bg-white text-red-600 shadow" : "bg-zinc-900 text-amber-400 shadow"}`}>⚠️ يحتاج متابعة</span>
            </div>
            <div className={`text-xs mt-1.5 leading-relaxed ${warning ? "text-white/85" : "text-zinc-700"}`}>
              كل مشكلة مميزة بلون <b>أحمر للمرتفع/الحرج</b> و <b>أصفر للمنخفض</b> — مرّر للأسفل للتفاصيل
            </div>
          </div>
          <div className={`hidden sm:flex flex-col items-center gap-1 px-4 py-2 rounded-xl border ${warning ? "bg-white/15 border-white/20 text-white" : "bg-black/10 border-black/10 text-zinc-900"}`}>
            <span className="text-2xl font-black leading-none">{totalFlags}</span>
            <span className="text-[10px] font-bold tracking-widest uppercase">مشكلة</span>
          </div>
        </div>
      );})()}

      {/* legend for tables — lab only */}
      {totalFlags>0 && (()=>{ const isLabResult = /تحاليل|تفسير التحاليل|الملخص السريع|النتائج المستخرجة|Biochemistry|Blood sugar/i.test(text) || (title||"").includes("تحاليل") || (title||"").includes("🩸"); if(!isLabResult) return null; return (
        <div className="mx-3 sm:mx-4 mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
          <span className="flex items-center gap-1.5 bg-red-500 text-white px-2.5 py-1 rounded-full shadow"><span className="w-2 h-2 bg-white rounded-full animate-pulse"/> مرتفع / حرج</span>
          <span className="flex items-center gap-1.5 bg-amber-500 text-black px-2.5 py-1 rounded-full"><span className="w-2 h-2 bg-black rounded-full"/> منخفض</span>
          <span className="flex items-center gap-1.5 bg-emerald-500 text-white px-2.5 py-1 rounded-full">✅ طبيعي</span>
        </div>
      );})()}

      <div className="p-3 sm:p-4 space-y-3">
        {hasStructured ? sections.map((sec, idx) => {
          const isOpen = expanded[idx] !== false;
          const secHasProblem = /مرتفع|منخفض|حرج|خطر|تحذير|ممنوع|غير طبيعي/i.test(sec.body);
          return (
            <div key={idx} className={`rounded-xl border overflow-hidden ${VARIANT_STYLES[sec.variant]} transition-all ${sec.variant==="danger" ? "ring-1 ring-red-500/20" : sec.variant==="warning" ? "ring-1 ring-amber-500/15" : ""}`}>
              <button onClick={()=>setExpanded(e=> ({...e, [idx]: !isOpen}))} className={`w-full flex items-center gap-2 px-3 sm:px-4 py-3 text-right hover:bg-white/[0.03] transition ${secHasProblem ? "bg-gradient-to-l from-red-500/10 to-transparent" : ""}`}>
                <span className="text-lg">{sec.icon}</span>
                <span className={`font-black text-sm flex-1 ${VARIANT_TITLE[sec.variant]}`}>{sec.title.replace(/^[\p{Emoji}\uFE0F\s]+/u,"")}</span>
                {secHasProblem && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-black animate-pulse">مشكلة</span>}
                {sec.variant==="danger" && !secHasProblem && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold hidden sm:inline">مهم</span>}
                <span className={`text-white/30 text-xs transition-transform ${isOpen ? "rotate-180" : ""}`}>▼</span>
              </button>
              {isOpen && (
                <div className="px-3 sm:px-4 pb-3 sm:pb-4 border-t border-white/5">
                  <div className="prose-dark prose-sm pt-2">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: TableWrapper as any,
                        thead: ({children}:any) => <thead className="bg-gradient-to-r from-violet-600/30 to-fuchsia-500/20 text-violet-100">{children}</thead>,
                        th: ({children}:any) => <HighlightTd isHeader>{children}</HighlightTd>,
                        td: ({children}:any) => <HighlightTd>{children}</HighlightTd>,
                        tr: ({children}:any) => {
                          // try to detect row flag from children text
                          const rowText = cellText(children);
                          const f = flagOfCell(rowText);
                          const rowCls = f==="critical" ? "bg-red-500/10 hover:bg-red-500/15 border-r-4 border-r-red-500" : f==="high" ? "bg-red-500/[0.07] hover:bg-red-500/10 border-r-4 border-r-red-400" : f==="low" ? "bg-amber-500/[0.08] hover:bg-amber-500/12 border-r-4 border-r-amber-400" : "hover:bg-white/[0.04]";
                          return <tr className={rowCls + " transition-colors"}>{children}</tr>;
                        },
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
            <div className="prose-dark">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                table: TableWrapper as any,
                th: ({children}:any)=><HighlightTd isHeader>{children}</HighlightTd>,
                td: ({children}:any)=><HighlightTd>{children}</HighlightTd>,
              }}>{text}</ReactMarkdown>
            </div>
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
