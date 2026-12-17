"use client";
import Link from "next/link";

export function WelcomeHero(){
  return (
    <div className="relative min-h-[92vh] sm:min-h-[88vh] flex flex-col items-center justify-center overflow-hidden rounded-none sm:rounded-[28px] border-0 sm:border sm:border-white/10 sm:mx-4 sm:mt-4 bg-gradient-to-br from-violet-600/20 via-fuchsia-500/10 to-cyan-500/15">
      {/* glow orbs */}
      <div className="absolute -top-20 -left-20 w-72 h-72 bg-violet-500/30 rounded-full blur-[80px]" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-cyan-500/25 rounded-full blur-[90px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-fuchsia-500/10 rounded-full blur-[80px]" />
      {/* grid subtle */}
      <div className="absolute inset-0 opacity-[0.06]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)", backgroundSize:"28px 28px"}} />

      {/* floating 3D pills - more elaborate for welcome */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] right-[8%] w-20 h-9 bg-gradient-to-r from-cyan-400 to-violet-500 rounded-full rotate-[-12deg] shadow-[0_12px_36px_rgba(124,58,237,0.45)] opacity-90 animate-float" />
        <div className="absolute top-[14%] left-[9%] w-14 h-14 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-2xl rotate-12 shadow-xl opacity-70 animate-float-delayed" style={{borderRadius:'14px 6px 14px 6px'}} />
        <div className="absolute bottom-[16%] left-[12%] w-16 h-7 bg-gradient-to-r from-fuchsia-500 to-violet-600 rounded-full rotate-[18deg] shadow-xl opacity-75 animate-float" />
        <div className="absolute bottom-[12%] right-[14%] w-12 h-12 bg-white/10 backdrop-blur border border-white/20 rounded-2xl rotate-45 animate-float-delayed" />
        <div className="absolute top-[42%] right-[18%] w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl rotate-6 shadow-lg opacity-60 animate-float" />
        <div className="absolute top-[48%] left-[16%] w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-400 rounded-full opacity-50 animate-float-delayed" />
        {/* DNA double helix */}
        <div className="absolute top-1/2 right-[6%] -translate-y-1/2 hidden sm:block">
          <div className="relative w-[28px] h-[200px] opacity-25">
            <div className="absolute left-0 top-0 w-[2px] h-full bg-gradient-to-b from-cyan-400 via-violet-400 to-fuchsia-400 rounded-full" />
            <div className="absolute right-0 top-0 w-[2px] h-full bg-gradient-to-b from-fuchsia-400 via-violet-400 to-cyan-400 rounded-full" />
            {Array.from({length:7}).map((_,i)=>(
              <div key={i} className="absolute w-[28px] h-[2px] bg-white/30 rounded-full" style={{top:`${i*28+12}px`, transform:`rotate(${i%2?12:-12}deg)`}} />
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-3xl mx-auto px-5 sm:px-8 text-center py-10 sm:py-14">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur px-4 py-2 rounded-full text-xs font-medium">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
          <span className="text-white/90">بوابة ذكية · قراءة محسّنة + 3D مستقبلي</span>
          <span className="hidden sm:inline text-white/30">·</span>
          <span className="hidden sm:inline text-cyan-300">v2.0</span>
        </div>

        <div className="mt-5 flex justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[20px] bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 flex items-center justify-center text-3xl sm:text-4xl shadow-[0_12px_40px_rgba(124,58,237,0.5)] border border-white/20">
            🧠
          </div>
        </div>

        <h1 className="mt-5 text-[36px] sm:text-[52px] font-black tracking-tight leading-[0.95]">
          <span className="animated-title">Pharmacy Brain</span>
        </h1>
        <p className="mt-1 text-[18px] sm:text-[22px] font-black text-white tracking-tight">بوابتك الصيدلية المتكاملة</p>
        <p className="mt-3 text-sm sm:text-[15px] text-white/60 max-w-[560px] mx-auto leading-relaxed">
          ارفع روشتة حتى لو خطها وحش — نحللها بالحروف، نفسّر تحاليلك باحترافية مع تنبيهات حرجة، نفحص التعارضات، ونجاوبك من الكتب الأصلية.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
          <Link href="/portal" className="btn-primary text-[15px] px-8 py-3.5 inline-flex items-center justify-center gap-2 shadow-[0_8px_32px_rgba(124,58,237,0.5)] hover:shadow-[0_12px_40px_rgba(124,58,237,0.6)]">
            ادخل البوابة
            <span className="text-lg">←</span>
          </Link>
          <Link href="/rx" className="px-8 py-3.5 rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur hover:bg-white/[0.10] text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 transition">
            👁️ جرّب قارئ الروشتات
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mt-6">
          <span className="text-[11px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-300 px-3.5 py-1.5 rounded-full">🧠 تخمين بالحروف</span>
          <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3.5 py-1.5 rounded-full">🔬 تحليل دقيق</span>
          <span className="text-[11px] bg-cyan-500/15 border border-cyan-500/20 text-cyan-300 px-3.5 py-1.5 rounded-full">⚡ استجابة فورية</span>
          <span className="text-[11px] bg-fuchsia-500/12 border border-fuchsia-500/20 text-fuchsia-300 px-3.5 py-1.5 rounded-full">🛡️ مضاد للهبد</span>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-8 max-w-xl mx-auto">
          <div className="glass-card p-3 text-center">
            <div className="text-lg">💊</div>
            <div className="text-[13px] font-black mt-1">70+ دواء</div>
            <div className="text-[11px] text-white/40">قاعدة موسعة</div>
          </div>
          <div className="glass-card p-3 text-center">
            <div className="text-lg">🤖</div>
            <div className="text-[13px] font-black mt-1">4 موديل</div>
            <div className="text-[11px] text-white/40">Vision قراءة</div>
          </div>
          <div className="glass-card p-3 text-center">
            <div className="text-lg">🩸</div>
            <div className="text-[13px] font-black mt-1">تحاليل</div>
            <div className="text-[11px] text-white/40">Premium</div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-6 text-[11px] text-white/25">
          <span className="w-1 h-1 rounded-full bg-white/30" /> اسحب للأسفل لاستكشاف <span className="w-1 h-1 rounded-full bg-white/30" />
        </div>
      </div>

      <style>{`@keyframes float{0%,100%{transform:translateY(0) rotate(var(--r,0))}50%{transform:translateY(-10px) rotate(var(--r,0))}} .animate-float{animation:float 4s ease-in-out infinite} .animate-float-delayed{animation:float 4.8s ease-in-out infinite 0.8s}`}</style>
    </div>
  )
}
