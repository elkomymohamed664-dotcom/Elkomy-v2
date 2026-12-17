"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Entry = { id:string; type:"rx"|"lab"|"drug"|"chat"; title:string; date:string; text:string };

export default function HistoryPage(){
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filter, setFilter] = useState<"all"|Entry["type"]>("all");

  useEffect(()=>{
    try{
      const raw = localStorage.getItem("pharmacy-brain-history");
      if(raw) setEntries(JSON.parse(raw));
    }catch{}
  },[]);

  const filtered = filter==="all" ? entries : entries.filter(e=>e.type===filter);

  function clearAll(){
    localStorage.removeItem("pharmacy-brain-history");
    setEntries([]);
  }

  // Listen for new saves via custom event from other pages
  useEffect(()=>{
    const onSave = (e:any)=> {
      if(e.detail) setEntries(prev=>[e.detail, ...prev].slice(0,50));
    };
    window.addEventListener("pharmacy-history-save" as any, onSave);
    return ()=> window.removeEventListener("pharmacy-history-save" as any, onSave);
  },[]);

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-700/15 via-zinc-600/10 to-violet-500/10 p-5">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
        <h1 className="relative text-xl font-black">📜 سجلي — المحفوظات</h1>
        <p className="relative text-xs text-white/50 mt-1">كل روشتة وتحليل وبحث دواء محفوظ هنا — مع إمكانية التصدير</p>
        <div className="relative flex gap-2 mt-3">
          <button onClick={clearAll} className="text-xs bg-red-500/15 border border-red-500/20 text-red-300 px-3 py-1.5 rounded-full hover:bg-red-500/25">🗑️ مسح الكل</button>
          <span className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-white/50">{entries.length} عنصر</span>
        </div>
      </div>

      <div className="flex gap-2 mt-4 flex-wrap">
        {(["all","rx","lab","drug","chat"] as const).map(f=>(
          <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 rounded-full text-xs border ${filter===f ? "bg-violet-600 text-white border-violet-500" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"}`}>
            {f==="all"?"الكل":f==="rx"?"روشتات":f==="lab"?"تحاليل":f==="drug"?"أدوية":"شات"}
          </button>
        ))}
      </div>

      {filtered.length===0 ? (
        <div className="mt-4 text-center py-12 glass-card border-dashed">
          <div className="text-3xl">📭</div>
          <div className="text-sm text-white/50 mt-2">لسه مفيش محفوظات — جرّب تحلل روشتة أو تحاليل وهي هتظهر هنا</div>
          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            <Link href="/rx" className="chip">👁️ روشتة</Link>
            <Link href="/lab" className="chip">🩸 تحليل</Link>
            <Link href="/drugs" className="chip">💊 دواء</Link>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {filtered.map(e=>(
            <div key={e.id} className="glass-card p-4 hover:border-violet-500/20 transition">
              <div className="flex items-center justify-between">
                <span className={`text-[11px] px-2 py-1 rounded-full border font-bold ${e.type==="rx"?"bg-violet-500/15 border-violet-500/20 text-violet-300":e.type==="lab"?"bg-cyan-500/15 border-cyan-500/20 text-cyan-300":e.type==="drug"?"bg-emerald-500/15 border-emerald-500/20 text-emerald-300":"bg-white/5 border-white/10 text-white/60"}`}>{e.type==="rx"?"روشتة":e.type==="lab"?"تحليل":e.type==="drug"?"دواء":"شات"} · {e.date}</span>
                <button onClick={()=>{ navigator.clipboard.writeText(e.text); }} className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded-full hover:bg-white/10">📋 نسخ</button>
              </div>
              <div className="font-bold text-sm mt-2">{e.title}</div>
              <div className="text-xs text-white/50 mt-1 line-clamp-3 leading-relaxed">{e.text.slice(0,140)}...</div>
            </div>
          ))}
        </div>
      )}

      <div className="glass-card p-4 mt-6">
        <div className="font-bold text-sm">🔒 الخصوصية</div>
        <div className="text-xs text-white/50 mt-1 leading-relaxed">السجل محفوظ محلياً في متصفحك فقط (localStorage) — مش بيترفع للسيرفر. تقدر تمسحه أي وقت.</div>
      </div>
    </main>
  )
}
