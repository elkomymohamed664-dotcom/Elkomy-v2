"use client";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a14]/80 border-b border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 flex items-center justify-center text-lg shadow-lg">🧬</div>
          <div>
            <div className="font-black text-[15px] leading-none tracking-tight">DrugBrain <span className="text-violet-400">OS</span></div>
            <div className="text-[11px] text-white/50">Hazem Ewida · Vercel + Groq + كتب</div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <a href="/api/health" target="_blank" className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full transition">🩺 فحص النظام</a>
          <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-full">● متصل</span>
        </div>
      </div>
    </header>
  );
}
