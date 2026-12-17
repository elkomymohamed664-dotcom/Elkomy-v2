"use client";
import Link from "next/link";
import { Hero3D, Stat3D } from "@/components/Pharmacy3D";
import { usePatient, PatientCard } from "@/lib/patient-context";

const FEATURES = [
  { href:"/rx", icon:"👁️", title:"قارئ الروشتات", desc:"OCR مزدوج + تخمين بالحروف + Confidence %", color:"from-violet-600/20 to-fuchsia-500/10 border-violet-500/20", badge:"محسّن ✓" },
  { href:"/lab", icon:"🩸", title:"تحليل التحاليل", desc:"Premium report + بانر حرج + فلترة رؤوس", color:"from-cyan-600/15 to-teal-500/10 border-cyan-500/20", badge:"دقيق" },
  { href:"/drugs", icon:"💊", title:"موسوعة الأدوية", desc:"بحث فوري + مصادر علمية موثّقة + تحديث", color:"from-emerald-600/15 to-green-500/10 border-emerald-500/20", badge:"Evidence ✓" },
  { href:"/interactions", icon:"⚠️", title:"فحص التعارضات", desc:"تصنيف الخطورة + السبب + المصدر", color:"from-amber-600/15 to-orange-500/10 border-amber-500/20", badge:"آمن" },
  { href:"/explorer", icon:"🧬", title:"المستكشف 3D", desc:"تركيب دوائي 3D + Functional Groups + MOA", color:"from-fuchsia-600/15 to-violet-500/10 border-fuchsia-500/20", badge:"جديد ✨" },
  { href:"/pharmacology", icon:"📖", title:"علم الأدوية", desc:"MOA · SAR · PK بعمق لكل دواء", color:"from-indigo-600/15 to-violet-500/10 border-indigo-500/20", badge:"تعليمي" },
  { href:"/cases", icon:"🎮", title:"الحالات التفاعلية", desc:"Case Simulator — درّب قرارك السريري", color:"from-cyan-600/15 to-emerald-500/10 border-cyan-500/20", badge:"تفاعلي" },
  { href:"/egypt-db", icon:"🇪🇬", title:"القاعدة المصرية", desc:"30 براند مصري + AltSpellings + EDA", color:"from-red-600/15 to-green-500/10 border-emerald-500/20", badge:"مصري" },
  { href:"/chat", icon:"💬", title:"المساعد الذكي", desc:"اسأل مع ذكر المرجع والصفحة", color:"from-violet-600/15 to-indigo-500/10 border-violet-500/20", badge:"ذكي" },
  { href:"/history", icon:"📜", title:"سجلي", desc:"محفوظاتك محلياً 50 عنصر + تصدير", color:"from-zinc-700/20 to-zinc-600/10 border-white/10", badge:"محفوظ" },
];

export default function PortalHome(){
  const { patientBadge } = usePatient();
  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="flex items-center justify-between mb-4">
        <Link href="/" className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-full transition">
          ✨ العودة لواجهة الترحيب
        </Link>
        <span className="text-xs text-white/30">Pharmacy Brain · البوابة</span>
      </div>

      <Hero3D />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        <Stat3D icon="💊" value="70+" label="دواء في القاعدة" color="from-violet-600/15 to-violet-800/10 border-violet-500/15" />
        <Stat3D icon="🩸" value="4 موديل" label="Vision للقراءة" color="from-cyan-600/15 to-cyan-800/10 border-cyan-500/15" />
        <Stat3D icon="⚡" value="<2s" label="متوسط الاستجابة" color="from-emerald-600/15 to-emerald-800/10 border-emerald-500/15" />
        <Stat3D icon="🛡️" value="مفلتر" label="ضد الهبد" color="from-fuchsia-600/15 to-fuchsia-800/10 border-fuchsia-500/15" />
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4 mt-4 items-start">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-black text-lg">🚀 بوابات سريعة</h2>
            <span className="text-xs bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/40">{patientBadge}</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
            {FEATURES.map(f=>(
              <Link key={f.href} href={f.href} className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 hover:scale-[1.02] transition ${f.color}`}>
                <div className="absolute -right-10 -top-10 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition" />
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{f.icon}</span>
                  <span className="text-[10px] bg-white/10 border border-white/15 px-2 py-1 rounded-full">{f.badge}</span>
                </div>
                <div className="font-black text-sm mt-2">{f.title}</div>
                <div className="text-xs text-white/50 mt-1 leading-relaxed">{f.desc}</div>
                <div className="mt-3 text-xs text-violet-300 font-bold group-hover:gap-2 flex items-center gap-1">ادخل الآن <span>←</span></div>
              </Link>
            ))}
          </div>

          <div className="glass-card p-4 mt-4">
            <h3 className="font-black text-sm">✨ آخر التحديثات</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed">
              <li className="flex gap-2"><span className="text-emerald-400">●</span><span className="text-white/70">قائمة سوداء للهبد: Vancomycin/Augmentin/Salbutamol ممنوعين إلا لو حروفهم موجودة حرفياً</span></li>
              <li className="flex gap-2"><span className="text-violet-400">●</span><span className="text-white/70">قراءة مزدوجة محسّنة + sharpen للخط الوحش — محاولتين في مرة</span></li>
              <li className="flex gap-2"><span className="text-cyan-400">●</span><span className="text-white/70">فلترة رؤوس جداول التحاليل (Biochemistry/Test) + بانر حرج للمشاكل</span></li>
              <li className="flex gap-2"><span className="text-amber-400">●</span><span className="text-white/70">بوابة جديدة Pharmacy Brain بـ 7 صفحات وتصميم 3D دارك</span></li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <PatientCard />
          <div className="glass-card p-4">
            <div className="font-black text-sm">🧠 كيف تستخدم البوابة؟</div>
            <ol className="mt-3 space-y-2 text-xs text-white/60 leading-relaxed list-decimal pr-5">
              <li>ظبط بيانات المريض (العمر/الوزن/الحالات)</li>
              <li>اختر بوابة: روشتة / تحاليل / دواء / تعارضات</li>
              <li>ارفع صورة واضحة أو اكتب يدوياً</li>
              <li>راجع النتيجة + تخمين بالحروف مع الثقة</li>
            </ol>
            <Link href="/rx" className="btn-primary w-full text-center block mt-4">🚀 ابدأ بالروشتة</Link>
          </div>
        </div>
      </div>
    </main>
  )
}
