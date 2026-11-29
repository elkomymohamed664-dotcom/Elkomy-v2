"use client";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-2xl bg-[#070a14]/75 border-b border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-[11px] bg-gradient-to-br from-violet-600 via-violet-500 to-fuchsia-500 flex items-center justify-center text-[16px] shadow-[0_4px_16px_rgba(124,58,237,0.4)] ring-1 ring-white/10">
            ◈
          </div>
          <div className="leading-tight">
            <div className="flex items-baseline gap-2">
              <span className="font-black text-[15px] tracking-tight text-white">DrugBrain</span>
              <span className="text-[11px] font-bold tracking-[0.14em] text-violet-300 uppercase">OS</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 ml-1 text-[10px] font-bold tracking-wide bg-white/[0.06] border border-white/10 px-2 py-0.5 rounded-full text-white/60">v2.1</span>
            </div>
            <div className="text-[11px] text-white/45 font-medium -mt-0.5">Clinical Intelligence · Hazem Ewida</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/15 px-2.5 py-1 rounded-full font-semibold">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
              Groq Live
            </span>
            <span className="hidden lg:inline text-white/25">·</span>
            <span className="hidden lg:inline text-white/40 font-medium">Mosby · Lexicomp · 1145 contexts</span>
          </div>
          <a href="/api/health" target="_blank" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 px-3 py-1.5 rounded-full transition text-white/70 hover:text-white">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> System
          </a>
          <a href="https://github.com/hzaemewida/DrugBrain" target="_blank" className="w-8 h-8 grid place-items-center rounded-full bg-white/[0.06] border border-white/10 hover:bg-white/10 transition text-white/60">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.77.6-3.36-1.34-3.36-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.47 9.47 0 0 1 12 7.74a9.47 9.47 0 0 1 2.5.34c1.9-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .26.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>
          </a>
        </div>
      </div>
    </header>
  );
}
