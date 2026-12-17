import { buildContext } from "./knowledge";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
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

export interface Patient { gender: string; age: number; weight: number; conditions: string[]; }
export function ageCategory(age:number){ if(age<2) return "رضيع"; if(age<12) return "طفل"; if(age<18) return "مراهق"; if(age<65) return "بالغ"; return "كبير سن"; }

const WARNING_KEYWORDS = ["خطر","خطير","ممنوع","تحذير","تفاعل خطير","contraindicated","dangerous","warning","severe","نزيف","مميت","احذر","لا يجوز","يُمنع"];
export function isWarning(t:string){ const l=t.toLowerCase(); return WARNING_KEYWORDS.some(k=>l.includes(k)); }

function buildPatientBlock(p:Patient){
  const cat=ageCategory(p.age);
  let s=`المريض ${p.gender}، ${cat}، ${p.age} سنة، ${p.weight} كجم.`;
  if(p.conditions.length) s+=` حالات: ${p.conditions.join("، ")}.`;
  if(p.age<12) s+="\nتنبيه: طفل — احسب الجرعة mg/kg بدقة.";
  return s;
}

// client + server cache (dedupe repeated prompts)
const respCache = new Map<string,{data:any,ts:number}>();
const RESP_TTL = 4*60*1000;
function cacheKey(patient:Patient, query:string){ return `${patient.age}|${patient.weight}|${patient.gender}|${patient.conditions.join(",")}|${query.slice(0,200)}`; }

export async function askGroq(patient:Patient, query:string, opts:{isTable?:boolean}={}): Promise<{text:string;warning:boolean;model?:string}>{
  const apiKey = process.env.GROQ_API_KEY;
  if(!apiKey) throw new Error("GROQ_API_KEY مش موجود — Vercel → Settings → Environment Variables");
  if(!query?.trim()) throw new Error("السؤال فاضي");

  // trim very long inputs (OCR could be huge)
  const q = query.length>4000 ? query.slice(0,4000)+"... (تم الاقتطاع)" : query;

  const cKey = cacheKey(patient, q);
  const cached = respCache.get(cKey);
  if(cached && Date.now()-cached.ts < RESP_TTL) return cached.data;

  const tableInstr = opts.isTable ? "\nهام: اعرض الأدوية في جدول Markdown منسق بعناوين واضحة (الدواء | الجرعة | التكرار | ملاحظات)." : "";
  const bookContext = buildContext(q);
  const contextBlock = bookContext ? `\n\nالسياق من الكتب:\n${bookContext}\n\nاعتمد عليه أولاً.` : "";

  const system = `أنت DrugBrain — خبير صيدلي أكاديمي. أجب بالعربية المصرية الواضحة، منظم جداً بـ Markdown بعناوين ## مع إيموجي. كل قسم بعنوان واضح ومحتوى نقطي/جدولي. لا تخلط الأقسام. لا تشخّص نهائياً — انصح بمراجعة صيدلي/طبيب. استخدم مصادر الكتب عند توفرها واذكرها باختصار.`;
  const user = `بيانات المريض: ${buildPatientBlock(patient)}${tableInstr}${contextBlock}\nالسؤال: ${q}`;

  let lastErr="";
  for(const model of MODELS){
    try{
      const controller = new AbortController();
      const t = setTimeout(()=>controller.abort(), 22000);
      const res = await fetch(GROQ_URL,{
        method:"POST",
        headers:{ "Content-Type":"application/json", Authorization:`Bearer ${apiKey}` },
        body: JSON.stringify({ model, temperature:0.15, max_tokens:1600, messages:[{role:"system",content:system},{role:"user",content:user}] }),
        signal: controller.signal,
      });
      clearTimeout(t);
      if(res.ok){
        const data=await res.json();
        const text:string = data?.choices?.[0]?.message?.content ?? "مفيش رد.";
        const out={text, warning:isWarning(text), model};
        respCache.set(cKey,{data:out, ts:Date.now()});
        if(respCache.size>100) { const k = respCache.keys().next().value as string; if(k) respCache.delete(k); }
        return out;
      }
      lastErr = await res.text();
      const retryable = res.status===404 || res.status===400 || /model|decommissioned|not_found|does not exist/i.test(lastErr);
      if(!retryable) throw new Error(`Groq ${res.status} على ${model}: ${lastErr.slice(0,350)}`);
      // otherwise try next model
    }catch(e:any){
      lastErr = e?.message ?? String(e);
      if(e?.name==="AbortError"){ lastErr = `انتهت المهلة على ${model} — هنجرّب موديل تاني`; continue; }
      // network error -> try next model
      if(/fetch|network|abort|timeout/i.test(lastErr)) continue;
      // if it's explicit throw from above, rethrow
      if(lastErr.startsWith("Groq ")) throw new Error(lastErr);
    }
  }
  throw new Error(`الموديلات كلها فشلت. جرّب تاني أو افتح /api/health. آخر خطأ: ${lastErr.slice(0,500)}`);
}
