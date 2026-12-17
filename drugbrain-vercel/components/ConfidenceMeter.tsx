"use client";

export function ConfidenceMeter({ value, label, fragment, note }: { value: number; label?: string; fragment?: string; note?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  const level = pct >= 80 ? "عالي" : pct >= 50 ? "متوسط" : "منخفض — يحتاج مراجعة يدوية";
  const color = pct >= 80 ? "from-emerald-500 to-green-600" : pct >= 50 ? "from-amber-500 to-orange-600" : "from-red-500 to-rose-600";
  const bg = pct >= 80 ? "border-emerald-500/25 bg-emerald-500/10" : pct >= 50 ? "border-amber-500/25 bg-amber-500/10" : "border-red-500/30 bg-red-500/10";
  return (
    <div className={`glass-card p-4 border ${bg}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">🎯</span>
          <span className="font-black text-sm">{label ?? "نسبة الثقة في القراءة"}</span>
          <span className={`text-[11px] px-2.5 py-1 rounded-full font-black text-white bg-gradient-to-r ${color}`}>{pct}%</span>
        </div>
        <span className={`text-[11px] px-2.5 py-1 rounded-full border font-bold ${pct >= 80 ? "bg-emerald-500 text-white border-emerald-400" : pct >= 50 ? "bg-amber-500 text-black border-amber-400" : "bg-red-500 text-white border-red-400 animate-pulse"}`}>
          {level}
        </span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-white/60">
        {fragment && <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">📜 قرأ الحروف: <b className="text-white">{fragment}</b> → خمّن: <b className="text-violet-300">{label ?? ""}</b></span>}
        {note && <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">{note}</span>}
        <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">💡 لو &lt;50% راجع الروشتة يدوياً أو أعد الرفع بوضوح</span>
      </div>
    </div>
  );
}

export function ConfidenceLegend() {
  return (
    <div className="flex flex-wrap gap-2 text-[11px] font-bold">
      <span className="flex items-center gap-1.5 bg-emerald-500 text-white px-2.5 py-1 rounded-full">● ≥80% موثوق</span>
      <span className="flex items-center gap-1.5 bg-amber-500 text-black px-2.5 py-1 rounded-full">● 50-79% متوسط</span>
      <span className="flex items-center gap-1.5 bg-red-500 text-white px-2.5 py-1 rounded-full animate-pulse">● &lt;50% راجع يدوياً</span>
    </div>
  );
}
