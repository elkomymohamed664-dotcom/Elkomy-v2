import Link from "next/link";
import { WelcomeHero } from "@/components/WelcomeHero";



export default function LandingPage(){
  return (
    <main className="min-h-screen">
      <WelcomeHero />

      {/* Options preview section - same page teaser, main options still at /portal */}
      <section className="max-w-6xl mx-auto px-3 sm:px-5 py-6">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-[16px]">✨ استكشف البوابات</h2>
          <Link href="/portal" className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition">
            عرض كل الخيارات ←
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {[
            { href:"/rx", icon:"👁️", title:"قارئ الروشتات", desc:"OCR مزدوج + Confidence % حقيقي", color:"from-violet-600/20 to-fuchsia-500/10 border-violet-500/20" },
            { href:"/lab", icon:"🩸", title:"تحليل التحاليل", desc:"Premium + حدود التفسير · لا تشخيص", color:"from-cyan-600/15 to-teal-500/10 border-cyan-500/20" },
            { href:"/drugs", icon:"💊", title:"موسوعة الأدوية", desc:"70+ دواء + مصدر + تاريخ تحديث", color:"from-emerald-600/15 to-green-500/10 border-emerald-500/20" },
            { href:"/interactions", icon:"⚠️", title:"فحص التعارضات", desc:"مصنف حسب الخطورة + السبب", color:"from-amber-600/15 to-orange-500/10 border-amber-500/20" },
            { href:"/explorer", icon:"🧬", title:"المستكشف 3D", desc:"جزيء 3D + Functional Groups + MOA", color:"from-fuchsia-600/15 to-violet-500/10 border-fuchsia-500/20" },
            { href:"/pharmacology", icon:"📖", title:"علم الأدوية", desc:"MOA · SAR · PK بعمق", color:"from-indigo-600/15 to-violet-500/10 border-indigo-500/20" },
            { href:"/cases", icon:"🎮", title:"الحالات التفاعلية", desc:"Case Simulator للطلاب", color:"from-cyan-600/15 to-emerald-500/10 border-cyan-500/20" },
            { href:"/chat", icon:"💬", title:"المساعد الذكي", desc:"مع المرجع والصفحة", color:"from-violet-600/15 to-indigo-500/10 border-violet-500/20" },
            { href:"/history", icon:"📜", title:"سجلي", desc:"محفوظاتك في مكان واحد", color:"from-zinc-700/20 to-zinc-600/10 border-white/10" },
          ].map(f=>(
            <Link key={f.href} href={f.href} className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 hover:scale-[1.02] transition ${f.color}`}>
              <div className="absolute -right-8 -top-8 w-20 h-20 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition" />
              <div className="flex items-center gap-3">
                <span className="text-xl">{f.icon}</span>
                <span className="font-black text-sm">{f.title}</span>
              </div>
              <div className="text-xs text-white/50 mt-2 leading-relaxed">{f.desc}</div>
              <div className="mt-3 text-xs text-violet-300 font-bold flex items-center gap-1">ادخل ←</div>
            </Link>
          ))}
        </div>

        <div className="glass-card p-5 mt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="font-black text-sm">🚀 جاهز تبدأ؟</div>
            <div className="text-xs text-white/60 mt-1">ادخل البوابة الكاملة وشوف كل الإحصائيات والأدوات + بيانات المريض المحفوظة.</div>
          </div>
          <Link href="/portal" className="btn-primary whitespace-nowrap">ادخل البوابة الآن →</Link>
        </div>

        <div className="mt-4 text-center text-[11px] text-white/25">
          Pharmacy Brain · للتعليم فقط — مش بديل عن الطبيب/الصيدلي · Groq + Vercel
        </div>
      </section>
    </main>
  )
}
