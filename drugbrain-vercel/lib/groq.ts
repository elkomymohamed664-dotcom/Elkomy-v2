import { buildContext } from "./knowledge";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// تم تحديثها نوفمبر 2026 — موديلات Groq الحالية (القديمة اتوقفت)
const MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "meta-llama/llama-4-maverick-17b-128e-instruct",
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "moonshotai/kimi-k2-instruct-0905",
  "qwen/qwen3-32b",
  "llama-3.3-70b-versatile",
  "llama-3.1-70b-versatile",
  "llama-3.1-8b-instant",
  "gemma2-9b-it",
  "mixtral-8x7b-32768",
  "llama3-70b-8192",
  "llama3-8b-8192",
];

export interface Patient {
  gender: string;
  age: number;
  weight: number;
  conditions: string[];
}

export function ageCategory(age: number): string {
  if (age < 2) return "رضيع (أقل من سنتين)";
  if (age < 12) return "طفل";
  if (age < 18) return "مراهق";
  if (age < 65) return "بالغ";
  return "كبير سن";
}

const WARNING_KEYWORDS = [
  "خطر", "خطير", "ممنوع", "تحذير", "تفاعل خطير",
  "contraindicated", "dangerous", "warning", "severe",
  "نزيف", "مميت", "احذر", "لا يجوز", "يُمنع",
];

export function isWarning(text: string): boolean {
  const lower = text.toLowerCase();
  return WARNING_KEYWORDS.some((kw) => lower.includes(kw));
}

function buildPatientBlock(p: Patient): string {
  const cat = ageCategory(p.age);
  let s = `المريض ${p.gender}، فئة عمرية: ${cat}، عمره ${p.age} سنة، وزنه ${p.weight} كجم.`;
  if (p.conditions.length) s += ` عنده: ${p.conditions.join("، ")}.`;
  if (p.age < 12) s += "\nتنبيه: المريض طفل — احسب الجرعة على أساس الوزن (mg/kg) وكن دقيقاً جداً.";
  return s;
}

export async function askGroq(
  patient: Patient,
  query: string,
  opts: { isTable?: boolean } = {}
): Promise<{ text: string; warning: boolean }> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY مش موجود — ضيفه في Vercel → Settings → Environment Variables");
  }

  const tableInstr = opts.isTable
    ? "\nهام: اعرض الأدوية في جدول Markdown (الدواء | الجرعة | ملاحظات)."
    : "";

  // سياق من الكتب (Clinical Pharmacology + Stockley's + Mosby's) — بحث بالكلمات المفتاحية
  const bookContext = buildContext(query);
  const contextBlock = bookContext
    ? `\n\nالسياق من الكتب المرجعية:\n${bookContext}\n\nاعتمد على السياق ده أولاً، ولو مش كافي كمّل من معرفتك.`
    : "";

  const system = `أنت DrugBrain — خبير صيدلي. أجب باللهجة المصرية العامية، مع مراعاة بيانات المريض في الجرعات والتحذيرات. لو السؤال خارج الأدوية، وضّح إنك مساعد دوائي. لا تعطِ تشخيصاً نهائياً — شجّع مراجعة الطبيب/الصيدلي.`;

  const user = `بيانات المريض: ${buildPatientBlock(patient)}${tableInstr}${contextBlock}\nالسؤال: ${query}`;

  let lastErr = "";
  for (const model of MODELS) {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 2048,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const text: string = data?.choices?.[0]?.message?.content ?? "مفيش رد من النموذج.";
      return { text, warning: isWarning(text) };
    }
    lastErr = await res.text();
    // لو decommissioned/model_not_found جرّب الموديل اللي بعده
    const isRetryable = res.status === 404 || res.status === 400 || lastErr.includes("model") || lastErr.includes("decommissioned");
    if (!isRetryable) {
      throw new Error(`Groq API error (${res.status}) على ${model}: ${lastErr.slice(0, 400)}`);
    }
    // else continue to next model
  }
  throw new Error(`كل موديلات Groq فشلت. آخر خطأ: ${lastErr.slice(0, 600)}`);
}
