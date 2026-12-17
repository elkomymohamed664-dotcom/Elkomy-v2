export type Source = { label: string; detail: string; url?: string; year?: string };

export function EvidenceFooter({ drug, sources, updated = "ديسمبر 2025", verified = true }: { drug?: string; sources: Source[]; updated?: string; verified?: boolean }) {
  return (
    <div className="glass-card p-4 mt-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h4 className="font-black text-sm flex items-center gap-2">📚 المصادر العلمية {drug && <span className="text-violet-300">— {drug}</span>}</h4>
        <span className={`text-[11px] px-2.5 py-1 rounded-full border font-bold ${verified ? "bg-emerald-500/15 border-emerald-500/20 text-emerald-300" : "bg-amber-500/15 border-amber-500/20 text-amber-300"}`}>
          {verified ? "✅ موثّق" : "⚠️ يحتاج مراجعة"} · 🕒 {updated}
        </span>
      </div>
      <div className="mt-3 grid gap-2">
        {sources.map((s, i) => (
          <div key={i} className="flex gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition">
            <div className="w-7 h-7 rounded-lg bg-violet-600/15 border border-violet-500/20 flex items-center justify-center text-xs font-black text-violet-300 flex-shrink-0">{i + 1}</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white/90">{s.label} {s.year && <span className="text-white/40 font-normal">· {s.year}</span>}</div>
              <div className="text-[11px] text-white/50 leading-relaxed mt-0.5">{s.detail}</div>
              {s.url && <a href={s.url} target="_blank" className="text-[11px] text-violet-400 hover:text-violet-300 underline mt-1 inline-block">🔗 فتح المصدر</a>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 text-[11px] text-white/30 leading-relaxed border-t border-white/5 pt-3">
        💡 نحدّث قاعدة الأدوية دورياً — كل بطاقة دواء تظهر تاريخ آخر مراجعة والمصدر الأساسي (كتاب/قاعدة بيانات موثوقة). راجع دائماً النشرة الرسمية.
      </div>
    </div>
  );
}

export const DEFAULT_DRUG_SOURCES: Record<string, Source[]> = {
  Paracetamol: [
    { label: "Goodman & Gilman - Analgesics", detail: "Chapter Analgesic-Antipyretics · Paracetamol MOA central", year: "2023" },
    { label: "Lexicomp Drug Reference", detail: "Paracetamol - dosing, contraindications, hepatic warning", year: "2024" },
    { label: "FDA Label - Acetaminophen", detail: "Liver injury boxed warning, max 4g/day adults", url: "https://www.fda.gov", year: "2024" },
  ],
  Aspirin: [
    { label: "Goodman & Gilman - Antiplatelet", detail: "COX-1 irreversible inhibition mechanism", year: "2023" },
    { label: "BNF - Aspirin", detail: "Indications, bleeding risk, Reye syndrome", year: "2024" },
  ],
  Amoxicillin: [
    { label: "Goodman & Gilman - Beta-lactams", detail: "Cell wall synthesis inhibitor, PBP binding", year: "2023" },
    { label: "Sanford Guide", detail: "Amoxicillin spectrum & dosing renal adjustment", year: "2024" },
  ],
};
