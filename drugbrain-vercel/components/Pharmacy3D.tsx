"use client";
export function Hero3D(){
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br from-violet-600/20 via-fuchsia-500/10 to-cyan-500/15 p-6 sm:p-8">
      {/* glow orbs */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-violet-500/30 rounded-full blur-3xl" />
      <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-fuchsia-500/10 rounded-full blur-[60px]" />

      {/* floating 3D pills */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-6 right-8 w-14 h-8 bg-gradient-to-r from-cyan-400 to-violet-500 rounded-full rotate-[-15deg] shadow-[0_8px_24px_rgba(124,58,237,0.4)] opacity-80 animate-float" />
        <div className="absolute top-10 left-10 w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-2xl rotate-12 shadow-lg opacity-60 animate-float-delayed" style={{borderRadius:'12px 4px 12px 4px'}} />
        <div className="absolute bottom-8 left-1/3 w-12 h-6 bg-gradient-to-r from-fuchsia-500 to-violet-600 rounded-full rotate-[20deg] shadow-lg opacity-70 animate-float" />
        <div className="absolute bottom-10 right-1/4 w-8 h-8 bg-white/10 backdrop-blur border border-white/20 rounded-xl rotate-45 animate-float-delayed" />
        {/* DNA helix hint */}
        <div className="absolute top-1/2 right-6 w-[2px] h-28 bg-gradient-to-b from-cyan-400 via-violet-400 to-fuchsia-400 opacity-30 rounded-full blur-[0.5px]" />
        <div className="absolute top-1/2 right-10 w-[2px] h-28 bg-gradient-to-b from-fuchsia-400 via-violet-400 to-cyan-400 opacity-20 rounded-full blur-[0.5px]" />
      </div>

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-full text-xs">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" /> بوابة ذكية · قراءة محسّنة + 3D
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight leading-tight">
          <span className="animated-title">Pharmacy Brain</span>
          <span className="block text-white text-2xl sm:text-3xl mt-1">بوابتك الصيدلية المتكاملة</span>
        </h1>
        <p className="text-sm sm:text-[14px] text-white/60 mt-3 max-w-[560px] leading-relaxed">ارفع روشتة حتى لو خطها وحش — نترجمها بالحروف، نحلل تحاليلك باحترافية مع مؤشرات حرجة، نفحص التعارضات، ونجاوبك من الكتب الأصلية.</p>
        <div className="flex flex-wrap gap-2 mt-5">
          <span className="text-[11px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-300 px-3 py-1.5 rounded-full">🧠 تخمين بالحروف</span>
          <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full">🔬 تحليل دقيق للأرقام</span>
          <span className="text-[11px] bg-cyan-500/15 border border-cyan-500/20 text-cyan-300 px-3 py-1.5 rounded-full">⚡ استجابة فورية</span>
        </div>
      </div>

      <style>{`@keyframes float{0%,100%{transform:translateY(0) rotate(var(--r,0))}50%{transform:translateY(-8px) rotate(var(--r,0))}} .animate-float{animation:float 4s ease-in-out infinite} .animate-float-delayed{animation:float 4.8s ease-in-out infinite 0.8s}`}</style>
    </div>
  )
}

export function Stat3D({ icon, value, label, color }: { icon:string; value:string; label:string; color:string }){
  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br backdrop-blur p-4 ${color}`}>
      <div className="absolute -right-6 -bottom-6 text-5xl opacity-10 rotate-12">{icon}</div>
      <div className="relative">
        <div className="text-2xl font-black">{value}</div>
        <div className="text-xs text-white/60 mt-1">{label}</div>
      </div>
    </div>
  )
}
