"use client";

import { useState, useMemo } from "react";
import StructuredResult, { SkeletonPro } from "@/components/StructuredResult";
import OcrUpload from "@/components/OcrUpload";
import Header from "@/components/Header";
import { ageCategory, type Patient } from "@/lib/groq";
import { DRUG_LIST, searchDrugs } from "@/lib/drugs";

type Tab = "drug" | "rx" | "chat" | "interactions" | "lab";

const CONDITIONS = ["فشل كلوي","فشل كبدي","حمل","رضاعة","سكر","ضغط","حساسية من البنسلين"];

export default function Home() {
  const [tab, setTab] = useState<Tab>("drug");
  const [gender, setGender] = useState("ذكر");
  const [age, setAge] = useState(30);
  const [weight, setWeight] = useState(70);
  const [conditions, setConditions] = useState<string[]>([]);
  const [showPatient, setShowPatient] = useState(true);

  const [query, setQuery] = useState("");
  const [drugInput, setDrugInput] = useState("");
  const [drugSuggestions, setDrugSuggestions] = useState<typeof DRUG_LIST>([]);
  const [drugs, setDrugs] = useState("");
  const [rxText, setRxText] = useState("");
  const [labText, setLabText] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ text:string; warning:boolean; title?:string }|null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const patient: Patient = useMemo(()=>({ gender, age, weight, conditions }),[gender,age,weight,conditions]);
  const patientBadge = useMemo(()=> `${gender} · ${age} سنة · ${weight} كجم${conditions.length ? " · "+conditions.join("، ") : ""}`, [gender,age,weight,conditions]);

  function toggleCondition(c:string){ setConditions(p=> p.includes(c) ? p.filter(x=>x!==c) : [...p,c]); }
  function onDrugInputChange(v:string){ setDrugInput(v); setDrugSuggestions(v.trim().length>=1 ? searchDrugs(v) : []); }
  function popToast(m:string){ setToast(m); setTimeout(()=>setToast(null),2800); }

  async function callApi(path:string, payload:any, title?:string){
    if(loading) return;
    setLoading(true); setError(null); setResult(null);
    const ac = new AbortController();
    const timer = setTimeout(()=>ac.abort(), 26000);
    try{
      const res = await fetch(path,{ method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(payload), signal: ac.signal });
      const data = await res.json().catch(()=>({}));
      if(!res.ok) throw new Error(data.error || `خطأ ${res.status}`);
      setResult({ text: data.text, warning: data.warning, title });
      setTimeout(()=> document.getElementById("result-anchor")?.scrollIntoView({ behavior:"smooth", block:"start" }), 180);
    }catch(e:any){
      const msg = e?.name==="AbortError" ? "انتهت المهلة — جرّب تاني (الخادم بطيء لحظياً)" : (e?.message ?? "خطأ غير متوقع");
      setError(msg);
    }finally{ clearTimeout(timer); setLoading(false); }
  }

  const tabs: {id:Tab; label:string; kicker:string; icon:string}[] = [
    {id:"drug", label:"معلومات الدواء", kicker:"Drug Monograph", icon:"💊"},
    {id:"rx", label:"الروشتات", kicker:"Vision OCR", icon:"👁️"},
    {id:"chat", label:"استفسار", kicker:"Ask Anything", icon:"💬"},
    {id:"interactions", label:"التعارضات", kicker:"Safety Check", icon:"⚠️"},
    {id:"lab", label:"التحاليل", kicker:"Lab Review", icon:"🩸"},
  ];

  return (
    <>
      <Header />
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Hero - professional, restrained */}
        <div className="relative overflow-hidden rounded-[20px] border border-white/[0.06] bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent backdrop-blur-xl mb-6">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-transparent to-cyan-500/10" />
          <div className="absolute -top-24 -right-24 w-[420px] h-[420px] bg-violet-600/12 rounded-full blur-[80px]" />
          <div className="relative px-5 sm:px-8 py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-wide">
                <span className="bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2.5 py-1 rounded-full">● TRUSTED BY CLINICIANS</span>
                <span className="hidden sm:inline text-white/25">—</span>
                <span className="hidden sm:inline text-white/45 font-medium">Mosby · Lexicomp · 1145 contexts indexed</span>
              </div>
              <h1 className="animated-title text-[28px] sm:text-[34px] font-black tracking-tight leading-none mt-3">DrugBrain Intelligence OS</h1>
              <p className="text-[13.5px] leading-relaxed text-white/55 mt-2 max-w-[620px]">مساعدك الصيدلي الذكي — يجمع مصادر موثوقة، يحلل الروشتات بالرؤية الحاسوبية، ويفحص التفاعلات والتحاليل بدقة. مصمم للسرعة والثبات.</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <div className="flex items-center gap-2 bg-white/[0.06] border border-white/10 rounded-full px-3 py-1.5">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-white/80">Groq Ultra-Fast</span>
              </div>
              <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-full px-3 py-1.5 text-xs font-semibold text-white/60">⚡ 28s avg · 7 APIs</div>
            </div>
          </div>
          <div className="relative flex flex-wrap gap-2 px-5 sm:px-8 pb-4 -mt-1">
            {[
              {k:"دقة OCR", v:"Vision AI (Maverick)"},
              {k:"تغطية", v:"1145 دواء + كتب"},
              {k:"التحديث", v:"Live · Vercel Edge"},
            ].map(s=>(
              <span key={s.k} className="text-[11px] bg-black/20 border border-white/5 px-3 py-1 rounded-full"><b className="text-white/90">{s.k}</b> <span className="text-white/40">—</span> <span className="text-white/60">{s.v}</span></span>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[340px_1fr] gap-5 items-start">
          {/* Sidebar — Patient Profile */}
          <aside className="glass-card-strong overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-500 grid place-items-center text-white shadow">👤</div>
                <div>
                  <div className="text-[13px] font-black leading-none">ملف المريض</div>
                  <div className="text-[11px] text-white/45">يؤثر على الجرعات والتحذيرات</div>
                </div>
              </div>
              <button onClick={()=>setShowPatient(v=>!v)} className="lg:hidden w-7 h-7 grid place-items-center rounded-full bg-white/5 border border-white/10 text-white/60">{showPatient ? "−" : "+"}</button>
            </div>

            {showPatient && (
              <div className="p-5 animate-fadeIn space-y-5">
                <div>
                  <label className="text-[11px] font-bold tracking-wide text-white/45 uppercase">الجنس</label>
                  <div className="flex gap-2 mt-2">
                    {(["ذكر","أنثى"] as const).map(g=>(
                      <button key={g} onClick={()=>setGender(g)} className={`flex-1 py-2.5 rounded-xl text-sm font-extrabold border transition flex items-center justify-center gap-1.5 ${gender===g ? "bg-gradient-to-br from-violet-600 to-violet-500 text-white border-violet-500 shadow-[0_4px_16px_rgba(124,58,237,0.3)]" : "bg-white/[0.05] border-white/10 text-white/70 hover:bg-white/[0.08] hover:text-white"}`}>
                        {g==="ذكر" ? "♂" : "♀"} {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold tracking-wide text-white/45 uppercase">العمر</label>
                    <div className="relative mt-2">
                      <input type="number" value={age} min={0} max={120} onChange={e=>setAge(Math.max(0,Number(e.target.value)||0))} className="input-field text-center font-black pr-8" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-white/30 font-bold">سنة</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold tracking-wide text-white/45 uppercase">الوزن</label>
                    <div className="relative mt-2">
                      <input type="number" value={weight} min={1} max={300} onChange={e=>setWeight(Math.max(1,Number(e.target.value)||1))} className="input-field text-center font-black pr-8" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-white/30 font-bold">كجم</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-violet-500/[0.08] border border-violet-500/15 rounded-xl px-3.5 py-3">
                  <span className="text-xs font-semibold text-white/60">الفئة العمرية</span>
                  <span className="text-xs font-black bg-white text-violet-700 px-2.5 py-1 rounded-full">{ageCategory(age)}</span>
                </div>

                <div>
                  <div className="text-[11px] font-bold tracking-wide text-white/45 uppercase mb-2">الحالات الخاصة</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CONDITIONS.map(c=>(
                      <button key={c} onClick={()=>toggleCondition(c)} className={`chip ${conditions.includes(c) ? "chip-active" : ""}`}>{c}</button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-amber-500/8 border border-amber-500/15 p-3 flex gap-2.5">
                  <span className="text-amber-300 mt-0.5">ⓘ</span>
                  <p className="text-[11px] leading-5 text-white/55">للاستخدام التعليمي فقط — لا يغني عن استشارة صيدلي/طبيب. كل الجرعات تُحسب حسب العمر والوزن والحالة.</p>
                </div>
              </div>
            )}

            <div className="px-5 py-3 border-t border-white/[0.06] bg-white/[0.02] flex items-center justify-between">
              <span className="text-[11px] font-bold text-white/40">Patient Context</span>
              <span className="text-[11px] font-mono bg-black/30 border border-white/10 px-2 py-1 rounded-full text-white/50 truncate max-w-[180px]">{patientBadge}</span>
            </div>
          </aside>

          {/* Main */}
          <section className="min-w-0 space-y-4">
            {/* Tabs — segmented */}
            <div className="glass-card p-1.5 flex gap-1.5 overflow-x-auto">
              {tabs.map(t=>(
                <button key={t.id} onClick={()=>{ setTab(t.id); setError(null); setResult(null); }} className={`tab-pill flex-1 min-w-[108px] flex-shrink-0 flex flex-col items-center gap-0.5 py-2.5 ${tab===t.id ? "tab-pill-active" : "tab-pill-idle"}`}>
                  <span className="text-[13px] leading-none flex items-center gap-1.5"><span className="opacity-90">{t.icon}</span> {t.label}</span>
                  <span className={`text-[10px] font-semibold tracking-wide uppercase ${tab===t.id ? "text-white/75" : "text-white/35"}`}>{t.kicker}</span>
                </button>
              ))}
            </div>

            <div className="glass-card p-5 sm:p-6">
              {tab==="drug" && (
                <div className="animate-fadeIn">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-[15px] font-black tracking-tight flex items-center gap-2">💊 معلومات الدواء <span className="text-[10px] font-bold tracking-widest uppercase bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2 py-0.5 rounded-full">Monograph</span></h2>
                      <p className="text-[12.5px] text-white/45 mt-1">اكتب الاسم العلمي أو التجاري (عربي/إنجليزي) — اقتراحات لحظية</p>
                    </div>
                    <span className="hidden sm:inline text-[11px] font-semibold bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/40">EN · AR</span>
                  </div>

                  <div className="relative mt-4">
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30">⌕</span>
                    <input value={drugInput} onChange={e=>onDrugInputChange(e.target.value)} placeholder="مثال: Paracetamol / بنادول / Amoxicillin" className="input-field pr-10 text-[14px] py-3.5" onKeyDown={e=> e.key==="Enter" && drugInput.trim() && callApi("/api/drug",{patient, drug:drugInput}, `💊 ${drugInput}`)} />
                    {drugSuggestions.length>0 && (
                      <div className="absolute z-20 w-full mt-2 bg-[#0f1226] border border-violet-500/20 rounded-xl overflow-hidden shadow-[0_16px_40px_rgba(0,0,0,0.5)] max-h-64 overflow-y-auto">
                        {drugSuggestions.map(d=>(
                          <button key={d.name} onClick={()=>{ setDrugInput(d.name); setDrugSuggestions([]); callApi("/api/drug",{patient, drug:d.name},`💊 ${d.name}`); }} className="w-full text-right px-4 py-3 hover:bg-violet-600/12 flex justify-between items-center border-b border-white/5 last:border-0 transition">
                            <span className="font-bold text-[13px] text-white">{d.name}</span>
                            <span className="text-xs text-white/45 mr-3 truncate max-w-[140px]">{d.ar ?? ""}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <button disabled={loading || !drugInput.trim()} onClick={()=>callApi("/api/drug",{patient, drug:drugInput}, `💊 ${drugInput}`)} className="btn-primary disabled:opacity-50">{loading ? "⏳ جارٍ الاسترجاع…" : "عرض بطاقة الدواء →"}</button>
                    <span className="text-[11px] text-white/30 hidden sm:inline">↵ Enter للبحث</span>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.06]">
                    <div className="text-[11px] font-bold tracking-wide text-white/35 uppercase mb-2">جرّب بسرعة</div>
                    <div className="flex flex-wrap gap-1.5">
                      {["Paracetamol","Aspirin","Amoxicillin","Omeprazole","Metformin","Atorvastatin","Amlodipine","Salbutamol"].map(n=>(
                        <button key={n} onClick={()=>{ setDrugInput(n); callApi("/api/drug",{patient, drug:n},`💊 ${n}`); }} className="chip text-xs">{n}</button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab==="chat" && (
                <div className="animate-fadeIn">
                  <h2 className="text-[15px] font-black">💬 استفسار حر</h2>
                  <p className="text-[12.5px] text-white/45 mt-1">اسأل عن جرعة، تداخل، بديل، أو حالة — الإجابة تراعي المريض الحالي</p>
                  <div className="relative mt-4">
                    <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="مثال: جرعة أموكسيسيلين لطفل 18 كجم مع حساسية بنسلين؟" className="input-field pr-4 pl-[86px] py-3.5" onKeyDown={e=> e.key==="Enter" && query.trim() && callApi("/api/chat",{patient, query})} />
                    <button onClick={()=> query.trim() && callApi("/api/chat",{patient, query})} disabled={loading || !query.trim()} className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white px-4 py-2 rounded-[10px] text-[13px] font-black transition shadow">إرسال</button>
                  </div>
                  <div className="text-[11px] text-white/30 mt-2">↵ Enter · تُستخدم كتب Mosby كمصدر أول</div>
                </div>
              )}

              {tab==="rx" && (
                <div className="animate-fadeIn">
                  <h2 className="text-[15px] font-black flex items-center gap-2">👁️ تحليل الروشتة <span className="text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold tracking-wide uppercase">Vision AI</span></h2>
                  <p className="text-[12.5px] text-white/45 mt-1">ارفع صورة واضحة — نقرأ حتى الخط الصعب ونصحح الأسماء</p>
                  <div className="mt-4"><OcrUpload label="📸 صورة الروشتة" value={rxText} onChange={setRxText} placeholder="أو اكتب النص: Panadol 500mg 3× يومياً..." /></div>
                  <button disabled={loading || !rxText.trim()} onClick={()=>callApi("/api/prescription",{patient, text:rxText},"🩺 تقرير الروشتة")} className="btn-primary w-full sm:w-auto disabled:opacity-50 mt-4">{loading ? "⏳ جارٍ التحليل…" : "تحليل الروشتة →"}</button>
                </div>
              )}

              {tab==="interactions" && (
                <div className="animate-fadeIn">
                  <h2 className="text-[15px] font-black">⚠️ فحص التعارضات</h2>
                  <p className="text-[12.5px] text-white/45 mt-1">اكتب كل دواء في سطر — نكشف التفاعلات الخطيرة فوراً</p>
                  <textarea value={drugs} onChange={e=>setDrugs(e.target.value)} placeholder={"Warfarin\nAspirin\nIbuprofen"} rows={5} className="input-field mt-4 font-mono text-[13px] leading-relaxed" />
                  <button disabled={loading || !drugs.trim()} onClick={()=>callApi("/api/interactions",{patient, drugs},"⚠️ نتيجة التعارضات")} className="btn-primary w-full sm:w-auto mt-3 disabled:opacity-50">{loading ? "⏳ جارٍ الفحص…" : "فحص التفاعلات →"}</button>
                </div>
              )}

              {tab==="lab" && (
                <div className="animate-fadeIn">
                  <h2 className="text-[15px] font-black flex items-center gap-2">🩸 تفسير التحاليل <span className="text-[10px] bg-cyan-500/15 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded-full font-bold tracking-wide uppercase">Lab Review</span></h2>
                  <p className="text-[12.5px] text-white/45 mt-1">ارفع صورة التقرير — نستخرج الأرقام ونبرز غير الطبيعي بالألوان</p>
                  <div className="mt-4"><OcrUpload mode="lab" label="📸 صورة التحليل" value={labText} onChange={setLabText} placeholder="أو اكتب: Hb 8.5, WBC 12, Creatinine 1.8..." /></div>
                  <button disabled={loading || !labText.trim()} onClick={()=>callApi("/api/lab",{patient, text:labText},"🩸 تفسير التحاليل")} className="btn-primary w-full sm:w-auto mt-4 disabled:opacity-50">{loading ? "⏳ جارٍ التفسير…" : "تفسير النتائج →"}</button>
                </div>
              )}
            </div>

            <div id="result-anchor" />
            {loading && <SkeletonPro />}
            {error && (
              <div className="glass-card-warning p-4 animate-fadeIn">
                <div className="flex gap-3">
                  <span className="w-8 h-8 rounded-full bg-red-500/15 border border-red-500/20 grid place-items-center text-red-300 shrink-0">!</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-black text-red-200">تعذر إتمام الطلب</div>
                    <div className="text-[12.5px] text-red-200/75 mt-1 break-words leading-relaxed">{error}</div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <a href="/api/health" target="_blank" className="text-xs bg-white/10 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/15 text-white">فحص النظام</a>
                      <button onClick={()=>{ setError(null); popToast("جرّب مرة أخرى — لو استمر، أرسل لقطة شاشة"); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-white/70">إغلاق</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {result && <StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} />}

            {!result && !loading && !error && (
              <div className="glass-card border-dashed p-8 text-center">
                <div className="w-10 h-10 mx-auto rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-white/50">✦</div>
                <div className="text-[13px] font-bold text-white/60 mt-3">جاهز للعمل</div>
                <div className="text-[12px] text-white/35 mt-1 max-w-[420px] mx-auto leading-relaxed">اختر تبويباً وابدأ — كل الإجابات منسقة في بطاقات، مع جداول واضحة وألوان مميزة للحالات غير الطبيعية.</div>
              </div>
            )}
          </section>
        </div>

        <footer className="mt-8 border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] leading-relaxed">
          <div className="text-white/30">© {new Date().getFullYear()} DrugBrain OS · Hazem Ewida · للتعليم فقط — لا يغني عن استشارة صيدلي/طبيب</div>
          <div className="flex items-center gap-2">
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-white/45">Next.js 14 · Tailwind · Groq</span>
            <a href="https://github.com/hzaemewida/DrugBrain" className="underline decoration-white/20 hover:text-white/60">المصدر</a>
          </div>
        </footer>
      </main>

      {toast && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 glass-card-strong px-5 py-3 text-sm toast-enter shadow-2xl max-w-[90vw]">{toast}</div>}
    </>
  );
}
