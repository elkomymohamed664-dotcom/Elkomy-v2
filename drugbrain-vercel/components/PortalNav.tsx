"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/portal", label: "البوابة", icon: "🏠", desc: "الخيارات" },
  { href: "/rx", label: "الروشتات", icon: "👁️", desc: "OCR ذكي" },
  { href: "/lab", label: "التحاليل", icon: "🩸", desc: "تفسير" },
  { href: "/drugs", label: "الأدوية", icon: "💊", desc: "بحث" },
  { href: "/interactions", label: "التعارضات", icon: "⚠️", desc: "فحص" },
  { href: "/explorer", label: "المستكشف 3D", icon: "🧬", desc: "جزيئات" },
  { href: "/pharmacology", label: "علم الأدوية", icon: "📖", desc: "MOA·SAR·PK" },
  { href: "/cases", label: "الحالات", icon: "🎮", desc: "محاكي" },
  { href: "/egypt-db", label: "القاعدة المصرية", icon: "🇪🇬", desc: "EDA" },
  { href: "/chat", label: "المساعد", icon: "💬", desc: "اسأل" },
  { href: "/history", label: "سجلي", icon: "📜", desc: "المحفوظات" },
];

export default function PortalNav(){
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // Hide sidebar on immersive welcome landing (/)
  if (path === "/") return (
    <div className="lg:hidden sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a14]/70 border-b border-white/[0.06]">
      <div className="flex items-center justify-between px-3 py-2.5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 flex items-center justify-center">🧠</div>
          <span className="font-black text-[15px]">Pharmacy <span className="text-violet-400">Brain</span></span>
        </Link>
        <Link href="/portal" className="text-xs bg-white/10 border border-white/10 px-3 py-1.5 rounded-full">دخول البوابة ←</Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-[260px] shrink-0 sticky top-0 h-screen p-4 gap-4 overflow-y-auto">
        <Link href="/" className="glass-card-strong p-4 block hover:border-violet-500/30 transition">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 flex items-center justify-center text-xl shadow-lg shadow-violet-500/30">🧠</div>
            <div>
              <div className="font-black text-[16px] leading-none">Pharmacy <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">Brain</span></div>
              <div className="text-[11px] text-white/50">بوابة الصيدلة الذكية</div>
            </div>
          </div>
          <div className="mt-4 flex gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse" />
            <span className="text-[11px] text-emerald-300">متصل · Groq + Vercel</span>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {LINKS.map(l=>{
            const active = path === l.href || (l.href === "/portal" && path === "/portal");
            return (
              <Link key={l.href} href={l.href} className={`flex items-center gap-3 px-3 py-3 rounded-xl transition border ${active ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white border-transparent shadow-lg shadow-violet-500/20" : "bg-white/[0.04] border-white/5 hover:bg-white/[0.08] hover:border-white/10 text-white/70 hover:text-white"}`}>
                <span className="text-lg">{l.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-bold leading-none">{l.label}</div>
                  <div className={`text-[11px] ${active ? "text-white/70" : "text-white/40"}`}>{l.desc}</div>
                </div>
                {active && <span className="w-1.5 h-6 rounded-full bg-white/90" />}
              </Link>
            )
          })}
        </nav>

        <Link href="/" className="glass-card p-3 block hover:border-white/15 transition">
          <div className="text-xs font-bold text-white/80">✨ واجهة الترحيب</div>
          <div className="text-[11px] text-white/50 mt-1 leading-relaxed">ارجع للواجهة الرئيسية الـ 3D الافتتاحية.</div>
        </Link>
        <div className="text-[11px] text-white/25 text-center">Pharmacy Brain · v2 · للتعليم فقط</div>
      </aside>

      {/* Mobile top + drawer - hidden on landing already handled above, here for portal inner pages */}
      <div className="lg:hidden sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a14]/90 border-b border-white/[0.06]">
        <div className="flex items-center justify-between px-3 py-2.5">
          <Link href="/portal" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 flex items-center justify-center">🧠</div>
            <span className="font-black text-[15px]">Pharmacy <span className="text-violet-400">Brain</span></span>
          </Link>
          <button onClick={()=>setOpen(v=>!v)} className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">{open ? "✕" : "☰"}</button>
        </div>
        {open && (
          <div className="px-3 pb-3 grid grid-cols-3 gap-2 animate-fadeIn">
            <Link onClick={()=>setOpen(false)} href="/" className="rounded-xl p-3 text-center border bg-white/[0.03] border-white/10 text-white/60">
              <div className="text-lg">✨</div>
              <div className="text-xs font-bold mt-1">ترحيب</div>
            </Link>
            {LINKS.map(l=>{
              const active = path === l.href;
              return (
                <Link key={l.href} onClick={()=>setOpen(false)} href={l.href} className={`rounded-xl p-3 text-center border transition ${active ? "bg-violet-600 text-white border-violet-500" : "bg-white/[0.05] border-white/10 text-white/70"}`}>
                  <div className="text-lg">{l.icon}</div>
                  <div className="text-xs font-bold mt-1">{l.label}</div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
