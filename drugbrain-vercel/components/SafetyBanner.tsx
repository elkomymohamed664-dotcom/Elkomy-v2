export default function SafetyBanner({ variant = "default" }: { variant?: "default" | "compact" | "lab" }) {
  if (variant === "compact") {
    return (
      <div className="glass-card p-3 flex gap-3 items-start border-amber-500/20 bg-amber-500/[0.06]">
        <span className="text-lg leading-none mt-0.5">⚠️</span>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-black text-amber-300">تنبيه السلامة — للتعليم فقط</div>
          <div className="text-[11px] text-white/55 leading-relaxed mt-1">
            لا تعتبر هذه المعلومات تشخيصاً أو وصفة علاجية. أي قرار دوائي يجب مراجعة طبيب/صيدلي. لا تغيّر جرعاتك بناءً على الذكاء الاصطناعي وحده.
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/[0.08] to-orange-500/[0.06] backdrop-blur p-4 flex gap-4 items-start">
      <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-xl flex-shrink-0 shadow-md">🛡️</div>
      <div className="flex-1 min-w-0">
        <div className="font-black text-sm text-amber-200 flex items-center gap-2 flex-wrap">
          Patient Safety — سلامة المريض أولاً
          <span className="text-[10px] bg-amber-500 text-black px-2 py-0.5 rounded-full font-black">للتعليم فقط</span>
        </div>
        <p className="text-xs text-white/60 leading-relaxed mt-1.5">
          هذه المنصة أداة تعليمية — المعلومات مستندة لكتب فارما ومراجع، لكنها <b className="text-amber-300">لا تغني عن استشارة الطبيب/الصيدلي</b>. لا نعطي توصيات علاجية نهائية، ونعرض المصدر وتاريخ التحديث لكل معلومة. في حالات الطوارئ أو الجرعات الحرجة استشر مختص فوراً.
        </p>
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          <span className="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/60">📚 مصدر علمي مع كل إجابة</span>
          <span className="text-[11px] bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full text-emerald-300">🕒 آخر تحديث: ديسمبر 2025</span>
          <span className="text-[11px] bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-full text-violet-300">🔒 لا نحفظ بيانات حساسة</span>
        </div>
      </div>
    </div>
  );
}
