"use client";

import { useState, useMemo } from "react";

type Lab = {
  test: string;
  arabicName?: string;
  value: string;
  unit?: string;
  reference?: string;
  flag: string;
  confidence?: string;
};

type Props = {
  labs: Lab[];
  summary?: string;
  warnings?: string[];
  confidence?: string;
  engine?: "vision" | "tesseract" | null;
  quality?: { labCount: number; avgConf: string } | null;
  onLabsChange?: (labs: Lab[]) => void;
  onCopyText?: (text: string) => void;
};

function parseReference(ref?: string): { min: number; max: number } | null {
  if (!ref) return null;
  const nums = ref.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;
  const min = parseFloat(nums[0]);
  const max = parseFloat(nums[1]);
  if (isNaN(min) || isNaN(max) || min === max) return null;
  return min < max ? { min, max } : { min: max, max: min };
}

function getFlagMeta(flag: string) {
  const f = (flag || "").trim();
  if (/حرج|critical|خطر/i.test(f))
    return {
      key: "critical",
      label: "حرج",
      dot: "bg-rose-500",
      pill: "bg-rose-600 text-white border border-rose-400",
      row: "bg-rose-500/10",
      leftBorder: "border-r-rose-500",
      icon: "🚨",
      textColor: "text-rose-200",
      valueColor: "text-rose-300",
    };
  if (/مرتفع|عالي|high/i.test(f))
    return {
      key: "high",
      label: "مرتفع",
      dot: "bg-red-500",
      pill: "bg-red-500 text-white border border-red-300",
      row: "bg-red-500/5",
      leftBorder: "border-r-red-500",
      icon: "🔺",
      textColor: "text-red-200",
      valueColor: "text-red-300",
    };
  if (/منخفض|low/i.test(f))
    return {
      key: "low",
      label: "منخفض",
      dot: "bg-amber-500",
      pill: "bg-amber-400 text-zinc-900 border border-amber-300",
      row: "bg-amber-500/10",
      leftBorder: "border-r-amber-400",
      icon: "🔻",
      textColor: "text-amber-200",
      valueColor: "text-amber-300",
    };
  return {
    key: "normal",
    label: "طبيعي",
    dot: "bg-emerald-500",
    pill: "bg-emerald-500 text-white border border-emerald-300",
    row: "",
    leftBorder: "border-r-emerald-500",
    icon: "✅",
    textColor: "text-emerald-200",
    valueColor: "text-white",
  };
}

function MiniGauge({ value, refRange }: { value: string; refRange: string | undefined }) {
  const ref = useMemo(() => parseReference(refRange), [refRange]);
  const numVal = useMemo(() => {
    const n = parseFloat(String(value).replace(",", "."));
    return isNaN(n) ? null : n;
  }, [value]);

  if (!ref || numVal === null) {
    return <span className="text-xs text-white/20">—</span>;
  }

  const { min, max } = ref;
  const range = max - min;
  const visualMin = min - range * 0.25;
  const visualMax = max + range * 0.25;
  const visualRange = visualMax - visualMin;
  const pct = Math.max(0, Math.min(100, ((numVal - visualMin) / visualRange) * 100));
  const isInside = numVal >= min && numVal <= max;
  const isLow = numVal < min;

  return (
    <div className="w-full max-w-40 mx-auto">
      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden relative">
        <div
          className="absolute top-0 bottom-0 bg-emerald-500/40 rounded-full"
          style={{
            left: `${((min - visualMin) / visualRange) * 100}%`,
            width: `${(range / visualRange) * 100}%`,
          }}
        />
        <div
          className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow transition-all ${
            isInside ? "bg-emerald-500" : isLow ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ left: `calc(${pct}% - 6px)` }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-white/30 mt-1 font-mono">
        <span>{visualMin.toFixed(1)}</span>
        <span className="text-emerald-300">{min}–{max}</span>
        <span>{visualMax.toFixed(1)}</span>
      </div>
    </div>
  );
}

export default function LabReportPremium({ labs: rawLabs, summary, warnings, confidence, engine, quality, onLabsChange, onCopyText }: Props) {
  // Safety filter for header rows
  const labs = useMemo(() => rawLabs.filter(l => {
    const t = (l.test||"").trim().toLowerCase();
    if (!t || t.length < 2) return false;
    if (/^(result|reference|unit|biochemistry|investigation|test|value|normal range)$/i.test(t)) return false;
    if (t === "biochemistry" && !l.value) return false;
    if (/result.*reference/i.test(t)) return false;
    return true;
  }), [rawLabs]);

  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editVal, setEditVal] = useState("");

  const stats = useMemo(() => {
    let c = 0, h = 0, l = 0, n = 0;
    for (const lab of labs) {
      const m = getFlagMeta(lab.flag);
      if (m.key === "critical") c++;
      else if (m.key === "high") h++;
      else if (m.key === "low") l++;
      else n++;
    }
    return { c, h, l, n, total: labs.length, abnormal: c + h + l };
  }, [labs]);

  const abnormalLabs = useMemo(() => labs.filter(l => getFlagMeta(l.flag).key !== "normal").sort((a,b)=>{
    const order: any = { critical: 0, high: 1, low: 2 };
    return (order[getFlagMeta(a.flag).key] ?? 3) - (order[getFlagMeta(b.flag).key] ?? 3);
  }), [labs]);

  const dateStr = useMemo(() => new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }), []);

  function startEdit(idx: number, currentVal: string) {
    setEditingIdx(idx);
    setEditVal(currentVal);
  }
  function saveEdit(idx: number) {
    if (editingIdx !== idx) return;
    const v = editVal.trim();
    if (v !== labs[idx].value) {
      const next = [...labs];
      next[idx] = { ...next[idx], value: v };
      onLabsChange?.(next);
    }
    setEditingIdx(null);
  }

  function handleCopyTable() {
    const txt = labs.map((l) => `${l.test}${l.arabicName ? ` (${l.arabicName})` : ""}: ${l.value} ${l.unit ?? ""} | الطبيعي: ${l.reference ?? "—"} | الحالة: ${l.flag}`).join("\n");
    if (onCopyText) onCopyText(txt);
    else navigator.clipboard.writeText(txt);
  }

  if (labs.length === 0 && rawLabs.length > 0) {
    return (
      <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
        <div className="text-amber-300 font-black">⚠️ لم يتم التعرف على تحاليل صالحة</div>
        <div className="text-xs text-white/60 mt-1">الصورة قد تكون غير واضحة أو مقصوصة — حاول تصوير أوضح أو أضف التحاليل يدوياً</div>
        <button onClick={()=>{ const next=[...labs, { test:"تحليل جديد", value:"", unit:"", reference:"", flag:"طبيعي", confidence:"متوسط"}]; onLabsChange?.(next); }} className="mt-3 bg-white text-zinc-900 text-sm font-bold px-4 py-2 rounded-full">➕ إضافة يدوية</button>
      </div>
    );
  }

  if (labs.length === 0) return null;

  return (
    <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 shadow-xl">
      <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-cyan-500 to-emerald-500" />

      <div className="px-4 sm:px-6 pt-5 pb-4 bg-white/[0.03] border-b border-white/5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xl shadow flex-shrink-0">🧬</div>
            <div className="min-w-0">
              <h3 className="font-black text-lg leading-none text-white flex items-center gap-2">التقرير المخبري <span className="hidden sm:inline-flex text-[10px] bg-white/10 border border-white/10 px-2 py-1 rounded-full text-white/60">LAB REPORT</span></h3>
              <p className="text-xs text-white/50 mt-1.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />{dateStr}</span>
                <span className="w-1 h-1 rounded-full bg-white/20 hidden sm:block" />
                <span className="bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-[11px]">{engine === "vision" ? "Vision AI" : engine === "tesseract" ? "OCR" : "مباشر"} {quality && `• ${quality.avgConf}`}</span>
                <span className="text-white/60">{stats.total} تحليل</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button onClick={handleCopyTable} className="flex-1 sm:flex-none bg-white text-zinc-900 text-xs font-bold px-4 py-2.5 rounded-full shadow hover:bg-zinc-100">📋 نسخ الجدول</button>
            <button onClick={()=>window.print()} className="hidden sm:inline-flex bg-white/10 border border-white/15 text-white text-xs font-bold px-4 py-2.5 rounded-full">🖨️ طباعة</button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
            <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-white/40">الإجمالي</span><span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-sm">📊</span></div>
            <div className="mt-2 flex items-baseline gap-2"><span className="text-2xl font-black text-white">{stats.total}</span><span className="text-xs text-white/40">تحليل</span></div>
          </div>
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3.5">
            <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-emerald-300/70">طبيعي</span><span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">✓</span></div>
            <div className="mt-2 flex items-baseline gap-2"><span className="text-2xl font-black text-emerald-300">{stats.n}</span><span className="text-xs text-emerald-200/50">من {stats.total}</span></div>
          </div>
          <div className={`rounded-2xl border p-3.5 ${stats.abnormal > 0 ? "bg-amber-500/10 border-amber-500/30" : "bg-white/5 border-white/10"}`}>
            <div className="flex items-center justify-between"><span className={`text-[10px] font-bold ${stats.abnormal>0?"text-amber-300":"text-white/30"}`}>غير طبيعي</span><span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${stats.abnormal>0?"bg-amber-400 text-zinc-900":"bg-white/10 text-white/30"}`}>⚠</span></div>
            <div className="mt-2 flex items-baseline gap-2"><span className={`text-2xl font-black ${stats.abnormal>0?"text-amber-300":"text-white/40"}`}>{stats.abnormal}</span><span className="text-xs text-white/40">{stats.h} مرتفع · {stats.l} منخفض</span></div>
          </div>
          <div className={`rounded-2xl border p-3.5 ${stats.c > 0 ? "bg-rose-500/10 border-rose-500/30" : "bg-white/5 border-white/10"}`}>
            <div className="flex items-center justify-between"><span className={`text-[10px] font-bold ${stats.c>0?"text-rose-300":"text-white/30"}`}>حرج</span><span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${stats.c>0?"bg-rose-500 text-white animate-pulse":"bg-white/10 text-white/30"}`}>●</span></div>
            <div className="mt-2 flex items-baseline gap-2"><span className={`text-2xl font-black ${stats.c>0?"text-rose-300":"text-white/30"}`}>{stats.c}</span><span className="text-xs text-white/40">يتطلب تدخل</span></div>
          </div>
        </div>

        {stats.c > 0 && (
          <div className="mt-4 rounded-xl bg-rose-600 text-white px-4 py-3 flex gap-3 items-center">
            <span className="w-8 h-8 rounded-full bg-white text-rose-600 flex items-center justify-center font-black flex-shrink-0">!</span>
            <div className="min-w-0"><div className="font-black text-sm">تنبيه حرج — {stats.c} تحليل خطر</div><div className="text-xs text-white/80 mt-1">راجع الطبيب فوراً</div></div>
          </div>
        )}
        {stats.abnormal > 0 && stats.c === 0 && (
          <div className="mt-4 rounded-xl bg-amber-400 text-zinc-900 px-4 py-3 flex gap-3 items-center">
            <span className="w-8 h-8 rounded-full bg-zinc-900 text-amber-400 flex items-center justify-center text-sm">⚠</span>
            <div className="text-sm"><b>تنبيه:</b> {stats.abnormal} غير طبيعي — {stats.h>0?`${stats.h} مرتفع`:""} {stats.h>0&&stats.l>0?" و ":""} {stats.l>0?`${stats.l} منخفض`:""} — راجع الطبيب</div>
          </div>
        )}
        {stats.abnormal === 0 && (
          <div className="mt-4 rounded-xl bg-emerald-600 text-white px-4 py-3 flex gap-3 items-center">
            <span className="w-8 h-8 rounded-full bg-white text-emerald-600 flex items-center justify-center">✓</span>
            <div className="text-sm font-bold">ممتاز — كل القيم طبيعية</div>
          </div>
        )}
      </div>

      {stats.abnormal > 0 && (
        <div className="px-4 sm:px-6 py-4 bg-black/20 border-y border-white/5">
          <h4 className="font-black text-sm text-white flex items-center gap-2 mb-3"><span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />المشاكل المكتشفة <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{stats.abnormal} مشكلة</span></h4>
          <div className="grid sm:grid-cols-2 gap-3">
            {abnormalLabs.map((lab,i)=>{
              const meta=getFlagMeta(lab.flag);
              const isCritical=meta.key==="critical";
              const isHigh=meta.key==="high";
              const ref=parseReference(lab.reference);
              const numVal=parseFloat(String(lab.value).replace(",","."));
              let delta="";
              if(ref && !isNaN(numVal)){
                if(isHigh||isCritical){ const over=numVal-ref.max; delta=`+${over.toFixed(1)} فوق الطبيعي`; }
                else { const under=ref.min-numVal; delta=`-${under.toFixed(1)} تحت الطبيعي`; }
              }
              return (
                <div key={i} className={`rounded-2xl p-4 border-2 flex flex-col gap-2 ${isCritical?"bg-rose-600 border-rose-300 text-white":isHigh?"bg-red-500 border-red-300 text-white":"bg-amber-400 border-amber-300 text-zinc-900"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div><div className="font-black text-sm">{lab.test}</div>{lab.arabicName&&<div className="text-xs opacity-70">{lab.arabicName}</div>}<div className="text-xs mt-1 opacity-80">الطبيعي: {lab.reference||"—"} {lab.unit?`• ${lab.unit}`:""}</div></div>
                    <span className={`text-xs font-black px-3 py-1 rounded-full ${isCritical||isHigh?"bg-white text-red-600":"bg-zinc-900 text-amber-300"}`}>{meta.icon} {meta.label}</span>
                  </div>
                  <div className="flex items-baseline gap-2"><span className="font-mono font-black text-3xl">{lab.value}</span>{lab.unit&&<span className="text-xs font-bold opacity-70">{lab.unit}</span>}<span className={`mr-auto text-xs px-2 py-1 rounded-full font-bold ${isCritical||isHigh?"bg-white text-rose-600":"bg-zinc-900 text-amber-300"}`}>{delta||"خارج الطبيعي"}</span></div>
                  {isCritical&&<div className="text-xs bg-black/20 rounded-lg px-3 py-2 border border-white/20">🚨 حرج — راجع الطوارئ فوراً</div>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {(summary || (warnings && warnings.length>0)) && (
        <div className="px-4 sm:px-6 py-4 bg-white/[0.02] border-y border-white/5 space-y-3">
          {summary && <div className="flex gap-3"><span className="w-8 h-8 rounded-full bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-sm flex-shrink-0">💡</span><p className="text-sm text-white/75 leading-relaxed">{summary}</p></div>}
          {warnings && warnings.length>0 && <div className="flex gap-3"><span className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-sm flex-shrink-0">⚠️</span><p className="text-xs text-amber-200/80">{warnings.join(" · ")}</p></div>}
        </div>
      )}

      <div className="p-3 sm:p-4 bg-zinc-900">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
          <div className="hidden sm:flex items-center justify-between px-4 py-2.5 bg-white/5 border-b border-white/5 text-xs">
            <span className="font-bold text-white/50">جدول النتائج — اضغط على القيمة للتعديل</span>
            <span className="flex items-center gap-2 text-white/30"><span className="w-2 h-2 rounded-full bg-emerald-500" />طبيعي <span className="w-2 h-2 rounded-full bg-amber-400" />منخفض <span className="w-2 h-2 rounded-full bg-red-500" />مرتفع <span className="w-2 h-2 rounded-full bg-rose-500" />حرج</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-zinc-800 text-white/60 text-xs uppercase"><th className="text-right px-4 py-3">التحليل</th><th className="text-center px-3 py-3">القيمة</th><th className="text-center px-3 py-3 hidden sm:table-cell">المؤشر</th><th className="text-center px-3 py-3">الوحدة</th><th className="text-center px-3 py-3">الطبيعي</th><th className="text-center px-4 py-3">الحالة</th></tr></thead>
              <tbody className="divide-y divide-white/5">
                {labs.map((lab, idx)=>{
                  const meta=getFlagMeta(lab.flag);
                  const isEditing=editingIdx===idx;
                  return (
                    <tr key={idx} className={`border-r-4 ${meta.leftBorder} ${meta.row}`}>
                      <td className="px-4 py-3.5 text-right min-w-40"><div className="flex items-center gap-2"><span className={`w-1.5 h-1.5 rounded-full ${meta.dot} ${meta.key==="critical"?"animate-pulse":""}`} /><div><div className="font-black text-sm text-white">{lab.test}</div>{lab.arabicName&&<div className="text-xs text-white/40">{lab.arabicName}</div>}</div></div></td>
                      <td className="px-3 py-3.5 text-center">
                        {isEditing ? <input autoFocus value={editVal} onChange={e=>setEditVal(e.target.value)} onBlur={()=>saveEdit(idx)} onKeyDown={e=>{ if(e.key==="Enter") saveEdit(idx); if(e.key==="Escape") setEditingIdx(null); }} className="w-24 text-center font-mono font-black bg-white text-zinc-900 rounded-lg px-2 py-1.5 outline-none ring-2 ring-violet-500" /> : <button onClick={()=>startEdit(idx, lab.value)} className={`font-mono font-black text-lg px-3 py-1 rounded-lg border hover:bg-white/10 ${meta.valueColor}`}>{lab.value} <span className="text-xs opacity-40">✎</span></button>}
                      </td>
                      <td className="px-3 py-3.5 hidden sm:table-cell"><MiniGauge value={lab.value} refRange={lab.reference} /></td>
                      <td className="px-3 py-3.5 text-center"><span className="text-xs font-mono text-white/50 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">{lab.unit||"—"}</span></td>
                      <td className="px-3 py-3.5 text-center"><span className="text-xs font-mono text-white/30">{lab.reference||"—"}</span></td>
                      <td className="px-4 py-3.5 text-center"><span className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full ${meta.pill}`}>{meta.icon} {meta.label}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-white/5 border-t border-white/5 flex flex-wrap justify-between gap-2 text-xs text-white/30">
            <span>💡 اضغط على أي قيمة للتعديل</span>
            <span className="hidden sm:inline">{labs.length} صف</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={()=>{ const next=[...labs, { test:"تحليل جديد", value:"", unit:"", reference:"", flag:"طبيعي", confidence:"متوسط"}]; onLabsChange?.(next); }} className="text-xs font-bold bg-white/5 border border-white/15 text-white/70 px-4 py-2.5 rounded-full">➕ إضافة تحليل</button>
          <button onClick={handleCopyTable} className="text-xs font-bold bg-violet-600 text-white px-5 py-2.5 rounded-full">📋 نسخ الجدول</button>
        </div>
      </div>
      <div className="px-4 sm:px-6 py-3 bg-black/20 border-t border-white/5 flex justify-between gap-3 text-xs text-white/30">
        <span>⚠️ تعليمي فقط — راجع الطبيب · DrugBrain OS</span>
        <span className="hidden sm:inline font-mono">LAB-RPT-{new Date().getFullYear()}</span>
      </div>
    </div>
  );
}
