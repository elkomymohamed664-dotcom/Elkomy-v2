"use client";

import { useState } from "react";
import ResultCard from "@/components/ResultCard";
import OcrUpload from "@/components/OcrUpload";
import { ageCategory, type Patient } from "@/lib/groq";
import { DRUG_LIST, searchDrugs } from "@/lib/drugs";

type Tab = "drug" | "rx" | "chat" | "interactions" | "lab";

const CONDITIONS = [
  "فشل كلوي",
  "فشل كبدي",
  "حمل",
  "رضاعة",
  "سكر",
  "ضغط",
  "حساسية من البنسلين",
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("drug");
  const [gender, setGender] = useState("ذكر");
  const [age, setAge] = useState(30);
  const [weight, setWeight] = useState(70);
  const [conditions, setConditions] = useState<string[]>([]);

  const [query, setQuery] = useState("");
  const [drugInput, setDrugInput] = useState("");
  const [drugSuggestions, setDrugSuggestions] = useState<typeof DRUG_LIST>([]);
  const [drugs, setDrugs] = useState("");
  const [rxText, setRxText] = useState("");
  const [labText, setLabText] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ text: string; warning: boolean; title?: string } | null>(null);

  const patient: Patient = { gender, age, weight, conditions };

  function toggleCondition(c: string) {
    setConditions((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  }

  function onDrugInputChange(v: string) {
    setDrugInput(v);
    setDrugSuggestions(v.trim().length >= 1 ? searchDrugs(v) : []);
  }

  async function callApi(path: string, payload: any, title?: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطأ في الطلب");
      setResult({ text: data.text, warning: data.warning, title });
    } catch (e: any) {
      setError(e?.message ?? "خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "drug", label: "💊 معلومات الدواء" },
    { id: "rx", label: "👁️ الروشتات" },
    { id: "chat", label: "💬 استفسار طبي" },
    { id: "interactions", label: "⚠️ التعارضات" },
    { id: "lab", label: "🩸 التحاليل" },
  ];

  return (
    <main className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <h1 className="animated-title text-4xl md:text-5xl font-black text-center mb-2">
        🛸 DrugBrain Intelligence OS 🧬
      </h1>
      <p className="text-center text-gray-400 mb-8">
        مساعد صيدلي ذكي — نسخة Vercel (Next.js + Groq)
      </p>

      <div className="grid md:grid-cols-[320px_1fr] gap-6">
        {/* Sidebar: Patient */}
        <aside className="glass-card p-5 h-fit">
          <h2 className="font-bold text-lg mb-4">👤 بيانات المريض</h2>

          <label className="block text-sm mb-1">الجنس</label>
          <div className="flex gap-2 mb-4">
            {["ذكر", "أنثى"].map((g) => (
              <button
                key={g}
                onClick={() => setGender(g)}
                className={`px-4 py-2 rounded-lg flex-1 ${
                  gender === g
                    ? "bg-gradient-to-l from-purple-600 to-pink-600 text-white"
                    : "bg-white/10"
                }`}
              >
                {g === "ذكر" ? "👨" : "👩"} {g}
              </button>
            ))}
          </div>

          <label className="block text-sm mb-1">العمر (سنة)</label>
          <input
            type="number"
            value={age}
            min={0}
            max={120}
            onChange={(e) => setAge(Number(e.target.value))}
            className="w-full bg-white/10 rounded-lg px-3 py-2 mb-3"
          />

          <label className="block text-sm mb-1">الوزن (كجم)</label>
          <input
            type="number"
            value={weight}
            min={1}
            max={200}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full bg-white/10 rounded-lg px-3 py-2 mb-3"
          />

          <div className="bg-purple-500/15 border border-purple-500/40 rounded-lg px-3 py-2 text-sm mb-4">
            الفئة العمرية: <b>{ageCategory(age)}</b>
          </div>

          <label className="block text-sm mb-2">حالات خاصة</label>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((c) => (
              <button
                key={c}
                onClick={() => toggleCondition(c)}
                className={`px-3 py-1.5 rounded-full text-sm ${
                  conditions.includes(c)
                    ? "bg-purple-600 text-white"
                    : "bg-white/10"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="mt-5 text-xs text-gray-400 leading-relaxed">
            ⚠️ للاستخدام التعليمي — مش بديل عن استشارة صيدلي/طبيب.
          </div>
        </aside>

        {/* Main */}
        <section>
          <div className="flex flex-wrap gap-2 mb-5">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setResult(null);
                  setError(null);
                }}
                className={`px-4 py-2 rounded-xl ${
                  tab === t.id
                    ? "bg-gradient-to-l from-purple-600 to-pink-600 text-white"
                    : "bg-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="glass-card p-5">
            {tab === "drug" && (
              <>
                <h2 className="font-bold mb-3">💊 معلومات الدواء — اكتب اسم الدواء</h2>
                <p className="text-sm text-gray-400 mb-3">اكتب الاسم العلمي أو التجاري (عربي أو إنجليزي) وهيظهرلك اقتراحات — دوس على الدواء أو اكتب أي اسم حتى لو مش في القائمة.</p>
                <div className="relative">
                  <input
                    value={drugInput}
                    onChange={(e) => onDrugInputChange(e.target.value)}
                    placeholder="مثال: بنادول / Paracetamol / Amoxicillin / أسبرين"
                    className="w-full bg-white/10 rounded-lg px-3 py-3"
                    onKeyDown={(e) => e.key === "Enter" && drugInput.trim() && callApi("/api/drug", { patient, drug: drugInput }, `💊 ${drugInput}`)}
                  />
                  {drugSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-[#1e1b2e] border border-purple-500/30 rounded-lg overflow-hidden shadow-xl">
                      {drugSuggestions.map((d) => (
                        <button
                          key={d.name}
                          onClick={() => {
                            setDrugInput(d.name);
                            setDrugSuggestions([]);
                            callApi("/api/drug", { patient, drug: d.name }, `💊 ${d.name}`);
                          }}
                          className="w-full text-right px-4 py-2 hover:bg-purple-600/30 flex justify-between items-center"
                        >
                          <span className="font-bold">{d.name}</span>
                          {d.ar && <span className="text-sm text-gray-400">{d.ar}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <button
                    disabled={loading || !drugInput.trim()}
                    onClick={() => callApi("/api/drug", { patient, drug: drugInput }, `💊 ${drugInput}`)}
                    className="bg-gradient-to-l from-purple-600 to-pink-600 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
                  >
                    {loading ? "⏳ جاري الجلب..." : "📖 عرض معلومات الدواء"}
                  </button>
                  {drugSuggestions.length === 0 && drugInput.trim().length >= 2 && (
                    <span className="text-xs text-gray-400 self-center">مفيش اقتراح؟ دوس عرض وهيجيب معلومات أي دواء تكتبه</span>
                  )}
                </div>
                {/* شريط أدوية شائعة */}
                <div className="mt-4">
                  <div className="text-xs text-gray-400 mb-2">جرّب بسرعة:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Paracetamol","Aspirin","Amoxicillin","Omeprazole","Metformin","Atorvastatin","Amlodipine","Salbutamol"].map(n => (
                      <button key={n} onClick={() => { setDrugInput(n); callApi("/api/drug", { patient, drug: n }, `💊 ${n}`); }} className="text-xs bg-white/10 hover:bg-purple-600/40 px-3 py-1.5 rounded-full">{n}</button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === "chat" && (
              <>
                <h2 className="font-bold mb-3">💬 اسأل عن أي دواء أو حالة</h2>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="مثال: إيه جرعة Panadol لطفل وزنه 15 كجم؟"
                  className="w-full bg-white/10 rounded-lg px-3 py-3 mb-3"
                  onKeyDown={(e) => e.key === "Enter" && query.trim() && callApi("/api/chat", { patient, query })}
                />
                <button
                  disabled={loading || !query.trim()}
                  onClick={() => callApi("/api/chat", { patient, query })}
                  className="bg-gradient-to-l from-purple-600 to-pink-600 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
                >
                  {loading ? "⏳ جاري التفكير..." : "🔍 بحث"}
                </button>
              </>
            )}

            {tab === "rx" && (
              <>
                <h2 className="font-bold mb-3">👁️ تحليل الروشتات</h2>
                <OcrUpload
                  label="📸 ارفع صورة الروشتة (OCR في المتصفح)"
                  value={rxText}
                  onChange={setRxText}
                  placeholder="مثال: Panadol 500mg 3 مرات يومياً، Amoxicillin 250mg كل 8 ساعات..."
                />
                <button
                  disabled={loading || !rxText.trim()}
                  onClick={() => callApi("/api/prescription", { patient, text: rxText }, "🩺 التقرير")}
                  className="bg-gradient-to-l from-purple-600 to-pink-600 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
                >
                  {loading ? "⏳ جاري التحليل..." : "🚀 ابدأ التحليل"}
                </button>
              </>
            )}

            {tab === "interactions" && (
              <>
                <h2 className="font-bold mb-3">⚠️ فحص التعارضات الدوائية</h2>
                <textarea
                  value={drugs}
                  onChange={(e) => setDrugs(e.target.value)}
                  placeholder={"Warfarin\nAspirin\nIbuprofen"}
                  rows={5}
                  className="w-full bg-white/10 rounded-lg px-3 py-3 mb-3"
                />
                <button
                  disabled={loading || !drugs.trim()}
                  onClick={() => callApi("/api/interactions", { patient, drugs }, "⚠️ نتيجة الفحص")}
                  className="bg-gradient-to-l from-purple-600 to-pink-600 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
                >
                  {loading ? "⏳ جاري الفحص..." : "🚨 فحص"}
                </button>
              </>
            )}

            {tab === "lab" && (
              <>
                <h2 className="font-bold mb-3">🩸 تحليل نتائج التحاليل</h2>
                <OcrUpload
                  label="📸 ارفع صورة التحليل (OCR في المتصفح)"
                  value={labText}
                  onChange={setLabText}
                  placeholder="مثال: Hb 8.5, WBC 12, Platelets 150, Creatinine 1.8..."
                />
                <button
                  disabled={loading || !labText.trim()}
                  onClick={() => callApi("/api/lab", { patient, text: labText }, "🩸 نتائج التحليل")}
                  className="bg-gradient-to-l from-purple-600 to-pink-600 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
                >
                  {loading ? "⏳ جاري التحليل..." : "🧬 تحليل النتائج"}
                </button>
              </>
            )}
          </div>

          {error && (
            <div className="glass-card-warning p-4 mt-4 text-red-300">❌ {error}</div>
          )}

          {result && <ResultCard text={result.text} warning={result.warning} title={result.title} />}
        </section>
      </div>
    </main>
  );
}
