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
  const [labStructured, setLabStructured] = useState<any[] | null>(null);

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
      // scroll to result on mobile
      setTimeout(()=> document.getElementById("result-anchor")?.scrollIntoView({ behavior:"smooth", block:"start" }), 200);
    }catch(e:any){
      const msg = e?.name==="AbortError" ? "انتهت المهلة — جرّب تاني (الخادم بطيء لحظياً)" : (e?.message ?? "خطأ غير متوقع");
      setError(msg);
    }finally{ clearTimeout(timer); setLoading(false); }
  }

  const tabs: {id:Tab; label:string; desc:string}[] = [
    {id:"drug", label:"💊 معلومات الدواء", desc:"بطاقة كاملة"},
    {id:"rx", label:"👁️ الروشتات", desc:"OCR + تحليل"},
    {id:"chat", label:"💬 استفسار", desc:"اسأل أي حاجة"},
    {id:"interactions", label:"⚠️ تعارضات", desc:"افحص أدوية"},
    {id:"lab", label:"🩸 تحاليل", desc:"فسّر نتائج"},
  ];

  return (
    <>
      <Header />
      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-5">
        {/* Hero */}
        <div className="text-center mb-5">
          <h1 className="animated-title text-3xl sm:text-5xl font-black tracking-tight">DrugBrain Intelligence OS</h1>
          <p className="text-sm sm:text-[15px] text-white/50 mt-2">مساعدك الصيدلي الذكي — سريع، ثابت، بالكتب الأصلية + Groq</p>
          <div className="flex justify-center gap-2 mt-3 flex-wrap">
            <span className="text-[11px] bg-white/5 border border-white/10 px-3 py-1 rounded-full">⚡ استجابة سريعة</span>
            <span className="text-[11px] bg-violet-500/15 border border-violet-500/20 text-violet-300 px-3 py-1 rounded-full">📚 بالكتب</span>
            <span className="text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full">🛡️ لا يقع</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[320px_1fr] gap-4 items-start">
          {/* Sidebar */}
          <aside className="glass-card-strong p-4 lg:sticky lg:top-[64px]">
            <button onClick={()=>setShowPatient(v=>!v)} className="w-full flex items-center justify-between lg:cursor-default">
              <h2 className="font-black text-[15px]">👤 بيانات المريض</h2>
              <span className="lg:hidden text-white/50">{showPatient ? "▲" : "▼"}</span>
            </button>
            {showPatient && (
              <div className="mt-4 animate-fadeIn">
                <label className="text-xs text-white/60">الجنس</label>
                <div className="flex gap-2 mt-1 mb-3">
                  {(["ذكر","أنثى"] as const).map(g=>(
                    <button key={g} onClick={()=>setGender(g)} className={`flex-1 py-2.5 rounded-xl text-sm font-bold border transition ${gender===g ? "bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white border-transparent shadow-lg" : "bg-white/[0.06] border-white/10 hover:bg-white/10"}`}>
                      {g==="ذكر" ? "👨" : "👩"} {g}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-white/60">العمر</label>
                    <input type="number" value={age} min={0} max={120} onChange={e=>setAge(Math.max(0,Number(e.target.value)||0))} className="input-field mt-1 text-center font-bold" />
                  </div>
                  <div>
                    <label className="text-xs text-white/60">الوزن (كجم)</label>
                    <input type="number" value={weight} min={1} max={300} onChange={e=>setWeight(Math.max(1,Number(e.target.value)||1))} className="input-field mt-1 text-center font-bold" />
                  </div>
                </div>
                <div className="mt-3 bg-violet-500/10 border border-violet-500/20 rounded-xl px-3 py-2.5 text-xs flex justify-between">
                  <span className="text-white/60">الفئة العمرية</span><b className="text-violet-200">{ageCategory(age)}</b>
                </div>
                <div className="mt-3">
                  <div className="text-xs text-white/60 mb-2">حالات خاصة</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CONDITIONS.map(c=>(
                      <button key={c} onClick={()=>toggleCondition(c)} className={`chip ${conditions.includes(c) ? "chip-active" : ""}`}>{c}</button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 text-[11px] leading-relaxed text-white/35 bg-white/[0.03] border border-white/5 rounded-xl p-3">⚠️ للاستخدام التعليمي فقط — مش بديل عن استشارة صيدلي/طبيب. البيانات بتأثر على الجرعات والتحذيرات.</div>
              </div>
            )}
          </aside>

          {/* Main */}
          <section className="min-w-0">
            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin" style={{ scrollbarWidth:"none" }}>
              {tabs.map(t=>(
                <button key={t.id} onClick={()=>{ setTab(t.id); setError(null); setResult(null); }} className={`tab-pill flex-shrink-0 ${tab===t.id ? "tab-pill-active" : "tab-pill-idle"}`}>
                  <div className="leading-none">{t.label}</div>
                  <div className={`text-[10px] mt-0.5 ${tab===t.id ? "text-white/70" : "text-white/40"}`}>{t.desc}</div>
                </button>
              ))}
            </div>

            <div className="glass-card p-4 sm:p-5 mt-2">
              {tab==="drug" && (
                <div className="animate-fadeIn">
                  <h2 className="font-black text-base">💊 معلومات الدواء</h2>
                  <p className="text-sm text-white/50 mt-1">اكتب الاسم العلمي أو التجاري (عربي/إنجليزي) — هيظهرلك اقتراحات فورية</p>
                  <div className="relative mt-3">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
                    <input value={drugInput} onChange={e=>onDrugInputChange(e.target.value)} placeholder="مثال: بنادول / Paracetamol / أسبرين" className="input-field pr-10 text-base" onKeyDown={e=> e.key==="Enter" && drugInput.trim() && callApi("/api/drug",{patient, drug:drugInput}, `💊 ${drugInput}`)} />
                    {drugSuggestions.length>0 && (
                      <div className="absolute z-20 w-full mt-2 bg-[#12122a] border border-violet-500/20 rounded-xl overflow-hidden shadow-2xl max-h-56 overflow-y-auto">
                        {drugSuggestions.map(d=>(
                          <button key={d.name} onClick={()=>{ setDrugInput(d.name); setDrugSuggestions([]); callApi("/api/drug",{patient, drug:d.name},`💊 ${d.name}`); }} className="w-full text-right px-4 py-3 hover:bg-violet-600/15 flex justify-between items-center border-b border-white/5 last:border-0">
                            <span className="font-bold text-sm">{d.name}</span>
                            <span className="text-xs text-white/50 mr-3">{d.ar ?? ""}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <button disabled={loading || !drugInput.trim()} onClick={()=>callApi("/api/drug",{patient, drug:drugInput}, `💊 ${drugInput}`)} className="btn-primary disabled:opacity-50">{loading ? "⏳ جاري الجلب..." : "📖 عرض معلومات الدواء"}</button>
                    <span className="text-xs text-white/30 self-center hidden sm:block">أو اختار من تحت 👇</span>
                  </div>
                  <div className="mt-4">
                    <div className="text-xs text-white/40 mb-2">جرّب بسرعة</div>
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
                  <h2 className="font-black">💬 اسأل عن أي دواء أو حالة</h2>
                  <div className="relative mt-3">
                    <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="مثال: جرعة البنادول لطفل 15 كجم؟" className="input-field pr-10" onKeyDown={e=> e.key==="Enter" && query.trim() && callApi("/api/chat",{patient, query})} />
                    <button onClick={()=> query.trim() && callApi("/api/chat",{patient, query})} disabled={loading || !query.trim()} className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-bold transition">بحث</button>
                  </div>
                  <div className="text-xs text-white/30 mt-2">اضغط Enter — الإجابة بتراعي عمر ووزن وحالات المريض</div>
                </div>
              )}

              {tab==="rx" && (
                <div className="animate-fadeIn">
                  <h2 className="font-black">👁️ تحليل الروشتات</h2>
                  <OcrUpload label="📸 ارفع صورة الروشتة" value={rxText} onChange={setRxText} placeholder="أو اكتب نص الروشتة يدوياً: Panadol 500mg 3× يومياً..." />
                  <button disabled={loading || !rxText.trim()} onClick={()=>callApi("/api/prescription",{patient, text:rxText},"🩺 تقرير الروشتة")} className="btn-primary w-full sm:w-auto disabled:opacity-50 mt-2">{loading ? "⏳ جاري التحليل..." : "🚀 حلل الروشتة"}</button>
                </div>
              )}

              {tab==="interactions" && (
                <div className="animate-fadeIn">
                  <h2 className="font-black">⚠️ فحص التعارضات</h2>
                  <p className="text-sm text-white/50 mt-1">اكتب كل دواء في سطر — هنفحص التفاعلات الخطيرة</p>
                  <textarea value={drugs} onChange={e=>setDrugs(e.target.value)} placeholder={"Warfarin\nAspirin\nIbuprofen"} rows={4} className="input-field mt-3 font-mono text-sm" />
                  <button disabled={loading || !drugs.trim()} onClick={()=>callApi("/api/interactions",{patient, drugs},"⚠️ نتيجة التعارضات")} className="btn-primary w-full sm:w-auto mt-3 disabled:opacity-50">{loading ? "⏳ جاري الفحص..." : "🚨 افحص الآن"}</button>
                </div>
              )}

              {tab==="lab" && (
                <div className="animate-fadeIn">
                  <h2 className="font-black">🩸 تحليل التحاليل</h2>
                  <OcrUpload mode="lab" label="📸 ارفع صورة التحليل" value={labText} onChange={setLabText} onLabData={setLabStructured} placeholder="أو اكتب النتائج: Hb 8.5, WBC 12, Creatinine 1.8..." />
                  <button disabled={loading || !labText.trim()} onClick={()=>callApi("/api/lab",{patient, text:labText, structuredLabs: labStructured},"🩸 تفسير التحاليل")} className="btn-primary w-full sm:w-auto mt-2 disabled:opacity-50">{loading ? "⏳ جاري التفسير..." : "🧬 فسّر النتائج"}</button>
                </div>
              )}
            </div>

            <div id="result-anchor" />
            {loading && <SkeletonPro />}
            {error && (
              <div className="glass-card-warning p-4 mt-4 animate-fadeIn">
                <div className="flex gap-3">
                  <span className="text-lg">❌</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-red-300">حصل خطأ</div>
                    <div className="text-sm text-red-200/80 mt-1 break-words">{error}</div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <a href="/api/health" target="_blank" className="text-xs bg-white/10 border border-white/10 px-3 py-1.5 rounded-full hover:bg-white/15">🩺 افحص النظام</a>
                      <button onClick={()=>{ setError(null); popToast("جرّب تاني — لو استمر ابعت سكرين"); }} className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">إغلاق</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {result && <StructuredResult text={result.text} warning={result.warning} title={result.title} patientBadge={patientBadge} />}

            {!result && !loading && !error && (
              <div className="mt-4 text-center py-8 glass-card border-dashed">
                <div className="text-3xl">✨</div>
                <div className="text-sm text-white/50 mt-2">اختار تبويب وابدأ — الإجابات بتيجي من الكتب + الذكاء الاصطناعي</div>
              </div>
            )}
          </section>
        </div>

        <footer className="mt-8 text-center text-xs text-white/25 py-6 border-t border-white/5">
          DrugBrain Intelligence OS · Hazem Ewida · للتعليم فقط — مش بديل عن الطبيب/الصيدلي · <a href="https://github.com/hzaemewida/DrugBrain" className="underline hover:text-white/50">المصدر</a>
        </footer>
      </main>

      {toast && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 glass-card-strong px-5 py-3 text-sm toast-enter shadow-2xl">{toast}</div>}
    </>
  );
}
