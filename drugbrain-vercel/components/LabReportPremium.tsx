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
  // Extract first two numbers from reference string like "12-16", "4.5-11.0", "70 - 110 mg/dL"
  const nums = ref.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;
  const min = parseFloat(nums[0]);
  const max = parseFloat(nums[1]);
  if (isNaN(min) || isNaN(max) || min === max) return null;
  // Ensure min < max
  return min < max ? { min, max } : { min: max, max: min };
}

function getFlagMeta(flag: string) {
  const f = (flag || "").trim();
  if (/حرج|critical|خطر/i.test(f))
    return {
      key: "critical",
      label: "حرج",
      shortLabel: "حرج",
      dot: "bg-rose-500",
      pill: "bg-rose-500 text-white shadow-md ring-1 ring-rose-400",
      row: "bg-rose-500/[0.06] hover:bg-rose-500/[0.09]",
      leftBorder: "border-r-rose-500",
      icon: "●",
      iconColor: "text-rose-500",
    };
  if (/مرتفع|عالي|high/i.test(f))
    return {
      key: "high",
      label: "مرتفع",
      shortLabel: "↑ مرتفع",
      dot: "bg-red-500",
      pill: "bg-red-500 text-white shadow-md ring-1 ring-red-400",
      row: "bg-red-500/[0.05] hover:bg-red-500/[0.08]",
      leftBorder: "border-r-red-500",
      icon: "▲",
      iconColor: "text-red-500",
    };
  if (/منخفض|low/i.test(f))
    return {
      key: "low",
      label: "منخفض",
      shortLabel: "↓ منخفض",
      dot: "bg-amber-500",
      pill: "bg-amber-400 text-zinc-900 shadow-md ring-1 ring-amber-300",
      row: "bg-amber-500/[0.06] hover:bg-amber-500/[0.09]",
      leftBorder: "border-r-amber-400",
      icon: "▼",
      iconColor: "text-amber-500",
    };
  return {
    key: "normal",
    label: "طبيعي",
    shortLabel: "طبيعي",
    dot: "bg-emerald-500",
    pill: "bg-emerald-500 text-white ring-1 ring-emerald-400 shadow-sm",
    row: "hover:bg-white/[0.03]",
    leftBorder: "border-r-emerald-500/40",
    icon: "✓",
    iconColor: "text-emerald-500",
  };
}

function MiniGauge({ value, refRange }: { value: string; refRange: string | undefined }) {
  const ref = useMemo(() => parseReference(refRange), [refRange]);
  const numVal = useMemo(() => {
    const n = parseFloat(String(value).replace(",", "."));
    return isNaN(n) ? null : n;
  }, [value]);

  if (!ref || numVal === null) {
    return <span className="text-[10px] text-white/20">—</span>;
  }

  const { min, max } = ref;
  const range = max - min;
  // Extend visual range 20% beyond on each side for context
  const visualMin = min - range * 0.25;
  const visualMax = max + range * 0.25;
  const visualRange = visualMax - visualMin;
  const pct = Math.max(0, Math.min(100, ((numVal - visualMin) / visualRange) * 100));
  const isInside = numVal >= min && numVal <= max;
  const isLow = numVal < min;
  const isHigh = numVal > max;

  return (
    <div className="w-full max-w-40 mx-auto">
      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden relative flex">
        {/* Normal zone */}
        <div
          className="absolute top-0 bottom-0 bg-emerald-500/30 rounded-full"
          style={{
            left: `${((min - visualMin) / visualRange) * 100}%`,
            width: `${(range / visualRange) * 100}%`,
          }}
        />
        {/* Value dot */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white shadow-md transition-all ${
            isInside ? "bg-emerald-500" : isLow ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ left: `calc(${pct}% - 5px)` }}
        />
      </div>
      <div className="flex justify-between text-[9px] text-white/25 mt-1 font-mono leading-none">
        <span>{visualMin.toFixed(1)}</span>
        <span className="text-emerald-300/60">{min}–{max}</span>
        <span>{visualMax.toFixed(1)}</span>
      </div>
    </div>
  );
}

export default function LabReportPremium({ labs: rawLabs, summary, warnings, confidence, engine, quality, onLabsChange, onCopyText }: Props) {
  // Filter out header rows that Vision might mistakenly extract
  const labs = useMemo(() => rawLabs.filter(l => {
    const t = (l.test||"").trim().toLowerCase();
    if (!t || t.length < 2) return false;
    if (/^(result|reference|unit|biochemistry|investigation|test|value|normal range)$/i.test(t)) return false;
    if (t === "biochemistry" && !l.value) return false;
    // If test name is exactly "Result Reference" etc, skip
    if (/result.*reference.*unit/i.test(t)) return false;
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

  const dateStr = useMemo(() => new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }), []);

  function startEdit(idx: number, currentVal: string) {
    setEditingIdx(idx);
    setEditVal(currentVal);
  }
  function saveEdit(idx: number) {
    if (editingIdx !== idx) return;
    const v = editVal.trim();
    if (v && v !== labs[idx].value) {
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

  function handlePrint() {
    window.print();
  }

  return (
    <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 shadow-xl lab-premium-print animate-fadeIn">
      {/* Top accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-cyan-500 to-emerald-500" />

      {/* Header — Medical report style */}
      <div className="px-4 sm:px-6 pt-5 pb-4 bg-gradient-to-b from-white/[0.06] to-transparent border-b border-white/5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xl shadow-lg shadow-violet-500/20 flex-shrink-0">
              🧬
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-[16px] sm:text-[18px] leading-none tracking-tight text-white flex items-center gap-2">
                التقرير المخبري
                <span className="hidden sm:inline-flex text-[10px] font-bold tracking-widest uppercase bg-white/10 border border-white/10 px-2 py-1 rounded-full text-white/60">LAB REPORT</span>
              </h3>
              <p className="text-[12px] text-white/45 mt-1.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {dateStr}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/20 hidden sm:block" />
                <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-[11px]">
                  {engine === "vision" ? "🧠 Vision AI" : engine === "tesseract" ? "🔤 OCR" : "📋 مباشر"} 
                  {quality && <span className="opacity-60">• {quality.avgConf}</span>}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/20 hidden sm:block" />
                <span className="text-white/60">{stats.total} تحليل مستخرج</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyTable}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white text-zinc-900 px-4 py-2.5 rounded-full hover:bg-zinc-100 transition shadow-md"
            >
              📋 نسخ الجدول
            </button>
            <button
              onClick={handlePrint}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold bg-white/10 border border-white/15 text-white px-4 py-2.5 rounded-full hover:bg-white/15 transition"
            >
              🖨️ طباعة
            </button>
            <button
              onClick={handleCopyTable}
              className="sm:hidden w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center"
              title="طباعة"
            >
              📋
            </button>
          </div>
        </div>

        {/* Stats Grid — Premium metric cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          {/* Total */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 backdrop-blur flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest uppercase text-white/40">الإجمالي</span>
              <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-sm">📊</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-white tracking-tight">{stats.total}</span>
              <span className="text-xs text-white/40">تحليل</span>
            </div>
            <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-white/40 rounded-full" style={{ width: "100%" }} />
            </div>
          </div>

          {/* Normal */}
          <div className="rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/20 p-3.5 backdrop-blur">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-300/70">طبيعي</span>
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs shadow">✓</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-300 tracking-tight">{stats.n}</span>
              <span className="text-xs text-emerald-200/50">من {stats.total}</span>
            </div>
            <div className="mt-2 h-1 bg-emerald-500/15 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${stats.total ? (stats.n / stats.total) * 100 : 0}%` }} />
            </div>
          </div>

          {/* Abnormal (high+low) */}
          <div className={`rounded-2xl border p-3.5 backdrop-blur ${stats.abnormal > 0 ? "bg-amber-500/[0.08] border-amber-500/25" : "bg-white/[0.04] border-white/10"}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold tracking-widest uppercase ${stats.abnormal > 0 ? "text-amber-300/80" : "text-white/40"}`}>غير طبيعي</span>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${stats.abnormal > 0 ? "bg-amber-400 text-zinc-900 shadow" : "bg-white/10 text-white/50"}`}>⚠</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-2xl font-black tracking-tight ${stats.abnormal > 0 ? "text-amber-300" : "text-white/60"}`}>{stats.abnormal}</span>
              <span className="text-xs text-white/40">{stats.h} مرتفع · {stats.l} منخفض</span>
            </div>
            <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all ${stats.abnormal > 0 ? "bg-amber-400" : "bg-white/20"}`} style={{ width: `${stats.total ? (stats.abnormal / stats.total) * 100 : 0}%` }} />
            </div>
          </div>

          {/* Critical */}
          <div className={`rounded-2xl border p-3.5 backdrop-blur ${stats.c > 0 ? "bg-rose-500/[0.10] border-rose-500/30 shadow-lg" : "bg-white/[0.04] border-white/10"}`}>
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold tracking-widest uppercase ${stats.c > 0 ? "text-rose-300" : "text-white/40"}`}>حرج</span>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${stats.c > 0 ? "bg-rose-500 text-white shadow animate-pulse" : "bg-white/10 text-white/30"}`}>●</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-2xl font-black tracking-tight ${stats.c > 0 ? "text-rose-300" : "text-white/30"}`}>{stats.c}</span>
              <span className="text-xs text-white/40">يتطلب تدخل</span>
            </div>
            <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${stats.c > 0 ? "bg-rose-500 animate-pulse" : "bg-white/10"}`} style={{ width: `${stats.total ? (stats.c / stats.total) * 100 : 0}%` }} />
            </div>
          </div>
        </div>

        {/* Critical alert banner */}
        {stats.c > 0 && (
          <div className="mt-4 rounded-xl bg-rose-500 text-white px-4 py-3 flex gap-3 items-center shadow-lg shadow-rose-500/20">
            <span className="w-8 h-8 rounded-full bg-white text-rose-600 flex items-center justify-center font-black text-sm flex-shrink-0">!</span>
            <div className="min-w-0">
              <div className="font-black text-sm leading-none">تنبيه حرج — يوجد {stats.c} تحليل خارج النطاق الخطر</div>
              <div className="text-xs text-white/80 mt-1 leading-relaxed">يرجى مراجعة الطبيب فوراً — هذه النتائج قد تحتاج تدخل عاجل</div>
            </div>
          </div>
        )}
        {stats.abnormal > 0 && stats.c === 0 && (
          <div className="mt-4 rounded-xl bg-amber-400 text-zinc-900 px-4 py-3 flex gap-3 items-center">
            <span className="w-8 h-8 rounded-full bg-zinc-900 text-amber-400 flex items-center justify-center text-sm">⚠</span>
            <div className="text-sm">
              <b>تنبيه:</b> يوجد {stats.abnormal} تحليل خارج الطبيعي — {stats.h > 0 ? `${stats.h} مرتفع` : ""} {stats.h > 0 && stats.l > 0 ? " و " : ""} {stats.l > 0 ? `${stats.l} منخفض` : ""} — راجع الطبيب
            </div>
          </div>
        )}
        {stats.abnormal === 0 && (
          <div className="mt-4 rounded-xl bg-emerald-500 text-white px-4 py-3 flex gap-3 items-center">
            <span className="w-8 h-8 rounded-full bg-white text-emerald-600 flex items-center justify-center">✓</span>
            <div className="text-sm font-bold">ممتاز — جميع القيم ضمن الطبيعي</div>
            <span className="mr-auto hidden sm:inline text-xs bg-white/20 px-3 py-1 rounded-full">استمر في المتابعة الدورية</span>
          </div>
        )}
      </div>

      {/* 🔥 PROBLEM SPOTLIGHT — ultra visible */}
      {stats.abnormal > 0 && (
        <div className="px-4 sm:px-6 py-4 bg-black/30 border-y border-red-500/10">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-black text-sm text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-sm" />
              المشاكل المكتشفة
              <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">{stats.abnormal} مشكلة</span>
            </h4>
            <span className="text-[11px] text-white/30 hidden sm:inline">راجع الطبيب — كل مشكلة مميزة بلونها</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {labs
              .filter((l) => getFlagMeta(l.flag).key !== "normal")
              .sort((a, b) => {
                const order = { critical: 0, high: 1, low: 2 } as any;
                return (order[getFlagMeta(a.flag).key] ?? 3) - (order[getFlagMeta(b.flag).key] ?? 3);
              })
              .map((lab, i) => {
                const meta = getFlagMeta(lab.flag);
                const isCritical = meta.key === "critical";
                const isHigh = meta.key === "high";
                const ref = parseReference(lab.reference);
                const numVal = parseFloat(String(lab.value).replace(",", "."));
                let deltaTxt = "";
                if (ref && !isNaN(numVal)) {
                  if (isHigh || isCritical) {
                    const over = numVal - ref.max;
                    const pct = ((over / ref.max) * 100).toFixed(0);
                    deltaTxt = `+${over.toFixed(1)} (+${pct}%) فوق الطبيعي`;
                  } else if (meta.key === "low") {
                    const under = ref.min - numVal;
                    const pct = ((under / ref.min) * 100).toFixed(0);
                    deltaTxt = `-${under.toFixed(1)} (-${pct}%) تحت الطبيعي`;
                  }
                }
                return (
                  <div
                    key={i}
                    className={`relative overflow-hidden rounded-2xl p-4 border-2 flex flex-col gap-2 ${
                      isCritical
                        ? "bg-gradient-to-br from-rose-600 to-red-600 border-rose-300 shadow-lg shadow-rose-500/20 animate-pulse"
                        : isHigh
                        ? "bg-gradient-to-br from-red-500 to-orange-500 border-red-300 shadow-md"
                        : "bg-gradient-to-br from-amber-400 to-yellow-400 border-amber-300 shadow-md"
                    }`}
                  >
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 pointer-events-none" />
                    <div className="relative flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className={`font-black text-sm leading-none truncate ${isCritical || isHigh ? "text-white" : "text-zinc-900"}`}>{lab.test}</div>
                        {lab.arabicName && <div className={`text-[11px] leading-none mt-1 truncate ${isCritical || isHigh ? "text-white/70" : "text-zinc-700"}`}>{lab.arabicName}</div>}
                        <div className={`text-[11px] mt-2 font-mono px-2 py-0.5 rounded-full inline-block border ${isCritical || isHigh ? "bg-black/20 text-white/80 border-white/20" : "bg-black/10 text-zinc-800 border-black/10"}`}>
                          الطبيعي: {lab.reference || "—"} {lab.unit ? `• ${lab.unit}` : ""}
                        </div>
                      </div>
                      <span className={`text-[11px] font-black px-3 py-1 rounded-full whitespace-nowrap ${isCritical ? "bg-white text-rose-600 shadow" : isHigh ? "bg-white text-red-600 shadow" : "bg-zinc-900 text-amber-300 shadow"}`}>
                        {meta.icon} {meta.label}
                      </span>
                    </div>
                    <div className="relative flex items-baseline gap-2 mt-1">
                      <span className={`font-black font-mono text-3xl tracking-tight leading-none ${isCritical || isHigh ? "text-white" : "text-zinc-900"}`}>{lab.value}</span>
                      {lab.unit && <span className={`text-xs font-bold ${isCritical || isHigh ? "text-white/70" : "text-zinc-700"}`}>{lab.unit}</span>}
                      <span className={`mr-auto text-[11px] font-bold px-2 py-1 rounded-full ${isCritical ? "bg-white text-rose-600" : isHigh ? "bg-white text-red-600" : "bg-zinc-900 text-amber-300"}`}>{deltaTxt || "خارج الطبيعي"}</span>
                    </div>
                    {isCritical && <div className="relative text-xs font-bold text-white/90 bg-black/20 rounded-lg px-3 py-2 border border-white/20 leading-relaxed">🚨 حرج — راجع الطوارئ/الطبيب فوراً</div>}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Summary / Warnings */}
      {(summary || (warnings && warnings.length > 0)) && (
        <div className="px-4 sm:px-6 py-4 bg-white/[0.02] border-y border-white/5 space-y-3">
          {summary && (
            <div className="flex gap-3">
              <span className="w-8 h-8 rounded-full bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-sm flex-shrink-0">💡</span>
              <p className="text-sm leading-relaxed text-white/75">{summary}</p>
            </div>
          )}
          {warnings && warnings.length > 0 && (
            <div className="flex gap-3">
              <span className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-sm flex-shrink-0">⚠️</span>
              <p className="text-xs leading-relaxed text-amber-200/80">{warnings.join(" · ")}</p>
            </div>
          )}
        </div>
      )}

      {/* Premium Table */}
      <div className="p-3 sm:p-4 bg-zinc-900">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] shadow-lg">
          {/* Table header legend */}
          <div className="hidden sm:flex items-center justify-between px-4 py-2.5 bg-white/[0.03] border-b border-white/5 text-[11px]">
            <span className="font-bold text-white/50 tracking-wide">جدول النتائج التفصيلي — اضغط على القيمة للتعديل</span>
            <span className="flex items-center gap-2 text-white/30">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> طبيعي
              <span className="w-2 h-2 rounded-full bg-amber-400" /> منخفض
              <span className="w-2 h-2 rounded-full bg-red-500" /> مرتفع
              <span className="w-2 h-2 rounded-full bg-rose-500" /> حرج
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-800 text-white/60 text-[11px] tracking-widest uppercase">
                  <th className="text-right font-bold px-4 py-3 whitespace-nowrap">التحليل</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap">القيمة</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap hidden sm:table-cell">المؤشر</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap">الوحدة</th>
                  <th className="text-center font-bold px-3 py-3 whitespace-nowrap">الطبيعي</th>
                  <th className="text-center font-bold px-4 py-3 whitespace-nowrap">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {labs.map((lab, idx) => {
                  const meta = getFlagMeta(lab.flag);
                  const isEditing = editingIdx === idx;
                  const isLowConf = lab.confidence === "منخفض";
                  return (
                    <tr
                      key={idx}
                      className={`group transition-colors border-r-4 ${meta.leftBorder} ${meta.row}`}
                    >
                      {/* Test name */}
                      <td className="px-4 py-3.5 text-right min-w-[160px]">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${meta.dot} ${meta.key === "critical" ? "animate-pulse shadow-sm" : ""}`} />
                          <div className="min-w-0">
                            <div className="font-black text-[13px] text-white leading-none truncate">{lab.test}</div>
                            {lab.arabicName && <div className="text-[11px] text-white/40 leading-none mt-1 truncate">{lab.arabicName}</div>}
                            {isLowConf && <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 mt-1">⚠️ ثقة منخفضة</span>}
                          </div>
                        </div>
                      </td>

                      {/* Value — editable */}
                      <td className="px-3 py-3.5 text-center">
                        {isEditing ? (
                          <input
                            autoFocus
                            value={editVal}
                            onChange={(e) => setEditVal(e.target.value)}
                            onBlur={() => saveEdit(idx)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit(idx);
                              if (e.key === "Escape") setEditingIdx(null);
                            }}
                            className="w-24 text-center font-mono font-black text-base bg-white text-zinc-900 rounded-lg px-2 py-1.5 outline-none ring-2 ring-violet-500 border-0"
                            placeholder="القيمة"
                          />
                        ) : (
                          <button
                            onClick={() => startEdit(idx, lab.value)}
                            className={`font-mono font-black text-[16px] tracking-tight px-3 py-1.5 rounded-lg transition hover:bg-white/10 border border-transparent hover:border-white/10 ${meta.key === "normal" ? "text-white" : meta.key === "low" ? "text-amber-300" : "text-red-300"}`}
                            title="اضغط للتعديل"
                          >
                            {lab.value}
                            <span className="ml-1 text-[11px] opacity-40 group-hover:opacity-100">✎</span>
                          </button>
                        )}
                      </td>

                      {/* Mini gauge */}
                      <td className="px-3 py-3.5 hidden sm:table-cell">
                        <MiniGauge value={lab.value} refRange={lab.reference} />
                      </td>

                      {/* Unit */}
                      <td className="px-3 py-3.5 text-center">
                        <span className="text-xs font-mono text-white/50 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full whitespace-nowrap">
                          {lab.unit || "—"}
                        </span>
                      </td>

                      {/* Reference */}
                      <td className="px-3 py-3.5 text-center">
                        <span className="text-xs font-mono text-white/35 whitespace-nowrap">{lab.reference || "—"}</span>
                      </td>

                      {/* Flag pill */}
                      <td className="px-4 py-3.5 text-center">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-black px-3.5 py-1.5 rounded-full whitespace-nowrap tracking-wide ${meta.pill}`}>
                          <span className="text-[11px] leading-none">{meta.icon}</span>
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div className="px-4 py-3 bg-white/[0.02] border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-[11px]">
            <span className="text-white/30">
              💡 اضغط على أي قيمة لتعديلها — التعديل يحدّث التفسير تلقائياً
            </span>
            <span className="text-white/20 hidden sm:inline">
              {labs.length} صف • محدّث {new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>

        {/* Add row / actions */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => {
              const next = [...labs, { test: "تحليل جديد", value: "", unit: "", reference: "", flag: "طبيعي", confidence: "متوسط" }];
              onLabsChange?.(next);
              setTimeout(() => startEdit(next.length - 1, ""), 100);
            }}
            className="text-xs font-bold bg-white/5 border border-white/15 text-white/70 px-4 py-2.5 rounded-full hover:bg-white/10 hover:text-white transition"
          >
            ➕ إضافة تحليل يدوي
          </button>
          <button
            onClick={handleCopyTable}
            className="text-xs font-bold bg-violet-600 text-white px-5 py-2.5 rounded-full hover:bg-violet-500 transition shadow"
          >
            📋 نسخ كجدول
          </button>
          <span className="text-[11px] text-white/25 self-center mr-auto hidden sm:inline">
            النقطة العشرية مهمة: 12.5 ≠ 125 — تأكد قبل الإرسال
          </span>
        </div>
      </div>

      {/* Footer disclaimer */}
      <div className="px-4 sm:px-6 py-3.5 bg-black/20 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] leading-relaxed text-white/30">
          ⚠️ هذا التقرير تعليمي فقط — لا يغني عن استشارة الطبيب المختص · <b className="text-white/50">DrugBrain OS</b> · دقة Vision AI {confidence ? `• ثقة ${confidence}` : ""}
        </span>
        <span className="text-[11px] font-mono text-white/20 hidden sm:inline">LAB-RPT-{new Date().getFullYear()}-{String(labs.length).padStart(3, "0")}</span>
      </div>
    </div>
  );
}
