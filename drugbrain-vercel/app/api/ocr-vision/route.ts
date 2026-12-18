import { NextRequest, NextResponse } from "next/server";
import { findMatchesFull, loadFullDB, splitPrescriptionLines } from "@/lib/eg-full";

export const runtime = "nodejs";
export const maxDuration = 60;

const GROQ_MODELS = [
  "meta-llama/llama-4-maverick-17b-128e-instruct",
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "llama-3.2-90b-vision-preview",
  "llama-3.2-11b-vision-preview",
];

const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-001",
  "gemini-1.5-flash",
  "gemini-1.5-flash-latest",
];

// Concise hint - only most ambiguous / cardiac cases, rest from 27k DB dynamically
const EGYPT_HINT_SHORT = `Carvid/Carvedilol, Dilatrend, Concor/Bisoprolol, Tareg/Valsartan/Diovan, Eraloner/Eplerenone, Empacoza/Empagliflozin/Jardiance, Atoreza/Ator+Ezetimibe, Examide/Torasemide, Lasix/Furosemide, Tritace/Ramipril, Coversyl/Perindopril, Plavix/Clopidogrel, Norvasc/Amlodipine, Vonaspire, Constipride, Spasmodigestin, Ventolin/Symbicort, Influvac/Vaxigrip, Vidrop, Augmentin, Panadol, Brufen, Cataflam`;

const PROMPT_RX = `You are Egyptian pharmacist OCR expert. This is VERY LOW QUALITY phone photo (landline phone, blurry, dark, far, tilted, with colored header and black borders) — YOU MUST STILL TRY.

YOUR TASK — 3 steps (even if image is terrible, never return empty):
1) Ignore the printed header completely (clinic name/logo/doctor name/heart icon). Focus ONLY on handwritten text after R/ or Rx — even if faint.
2) Transcribe line-by-line EXACTLY what you see — even if messy/partial. Keep Arabic instructions (قرص بعد الفطار/يوميا). Preserve doses like 6.25mg, 40mg, 10/10mg. If blurry, guess with confidence منخفض — never leave transcribedText empty unless page is truly white.
3) The prescription may contain 1 to 8 drugs — list each as separate line. Guess from visible letters even if 30% readable; confidence منخفض is OK.

Return ONLY valid JSON (no extra text):
{
  "transcribedText": "line-by-line literal transcription",
  "correctedText": "cleaned version",
  "predictedDrugs": [
    {"name": "DrugName dose", "fragment": "letters you actually read", "dose": "dose if visible else ''", "frequency": "frequency if visible else ''", "confidence": "عالي|متوسط|منخفض", "reason": "why"}
  ],
  "doctorInfo": "doctor/clinic if readable else ''",
  "diagnosis": "diagnosis if written else ''",
  "confidence": "عالي|متوسط|منخفض",
  "warnings": ["tip if blurry else []"]
}

Rules:
- fragment must be literal copy of letters you saw (even 3-4 letters).
- Confidence عالي only if fully readable, متوسط if half, منخفض if blurry guess — منخفض is ALLOWED and preferred over empty.
- Only if page is 100% white return predictedDrugs = []; otherwise always return at least 1 guess.
- Use hint for correction: ${EGYPT_HINT_SHORT}
- Example: "Carvid 6.25mg" not "Carvidol".
- Even if image is tiny/far, zoom mentally and try — do not say "unclear".`;

const PROMPT_LAB = `You are medical lab specialist + OCR expert. This is lab report photo.

Extract every test row precisely — numbers must be 100% correct.

Ignore header row (Test/Result/Reference/Unit). Each real row has: test name + numeric value + unit + reference.

- Decimals: 12.5 ≠ 125. Keep exact.
- Convert Arabic numerals ٠١٢٣٤٥٦٧٨٩ to 0123456789.
- flag: طبيعي/مرتفع/منخفض/حرج based on reference.

Return ONLY JSON:
{
  "transcribedText": "full table text",
  "correctedText": "formatted lines: Test: value unit (ref X-Y) [flag]",
  "extractedLabs": [{"test":"Hemoglobin","arabicName":"هيموجلوبين","value":"10.2","unit":"g/dL","reference":"12-16","flag":"منخفض","confidence":"عالي"}],
  "summary": "X tests, Y abnormal",
  "confidence": "عالي|متوسط|منخفض",
  "warnings": []
}`;

function extractJson(content: string): any | null {
  const candidates: string[] = [];
  const codeBlock = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  if (codeBlock) candidates.push(codeBlock[1]);
  const direct = content.match(/\{[\s\S]*\}/);
  if (direct) candidates.push(direct[0]);
  for (const c of candidates) {
    try {
      const cleaned = c.replace(/,\s*([}\]])/g, "$1");
      return JSON.parse(cleaned);
    } catch {}
  }
  return null;
}

async function callGroqVision(apiKey: string, model: string, prompt: string, dataUrl: string, isLab: boolean): Promise<{ content: string; model: string } | null> {
  const controller = new AbortController();
  const tm = setTimeout(() => controller.abort(), 34000);
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: isLab ? 0.05 : 0.1,
        max_tokens: isLab ? 3500 : 3000,
        messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: dataUrl } }] }],
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const txt = await res.text();
      if (/model|not_found|decommissioned|does not exist|invalid_request/i.test(txt)) return null;
      throw new Error(`Groq ${res.status}: ${txt.slice(0, 600)}`);
    }
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";
    if (!content) return null;
    return { content, model };
  } finally { clearTimeout(tm); }
}

async function callGeminiVision(apiKey: string, model: string, prompt: string, base64: string, mime: string, isLab: boolean): Promise<{ content: string; model: string } | null> {
  const controller = new AbortController();
  const tm = setTimeout(() => controller.abort(), 34000);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: mime, data: base64 } }] }],
        generationConfig: { temperature: isLab ? 0.1 : 0.15, maxOutputTokens: isLab ? 3500 : 3200 },
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const txt = await res.text();
      if (/not_found|unsupported|NOT_FOUND|PERMISSION|API_KEY|400|403/i.test(txt)) return null;
      throw new Error(`Gemini ${res.status}: ${txt.slice(0, 600)}`);
    }
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    const content: string = parts?.map((p: any) => p.text).join("\n") ?? "";
    if (!content) return null;
    return { content, model: `gemini:${model}` };
  } finally { clearTimeout(tm); }
}

function norm(s: string){
  return s.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g," ").trim();
}

// Drug Eye enrichment: for each transcribed line, find top candidates from 27k DB
function enrichWithDrugEye(parsed: any, rawContent: string): any {
  if (!parsed) return parsed;
  // Ensure DB loaded
  try { loadFullDB(); } catch {}
  const transcribed = (parsed.transcribedText || parsed.correctedText || rawContent || "").trim();
  const lines = splitPrescriptionLines(transcribed).filter(l=> l.length>=3);
  // Also consider predictedDrugs fragments as lines
  const drugFragments: string[] = [];
  if (parsed.predictedDrugs && Array.isArray(parsed.predictedDrugs)) {
    for (const d of parsed.predictedDrugs) {
      if (d.fragment) drugFragments.push(d.fragment);
      if (d.name) drugFragments.push(d.name);
    }
  }
  const allQueries = [...new Set([...lines, ...drugFragments])].slice(0, 12);

  // Build enrichment map: for each query, get top 3 matches
  const enrichment: any[] = [];
  for (const q of allQueries) {
    if (q.length < 3) continue;
    // Skip Arabic-only dosage instructions
    if (/قرص|يوم|بعد|قبل|مساء|صباح|على الريق/i.test(q) && q.length < 12) continue;
    const ms = findMatchesFull(q, 3);
    if (ms.length) {
      enrichment.push({ query: q, candidates: ms.map(m=> ({ name: m.drug.name, arabic: m.drug.arabic, active: m.drug.active, company: m.drug.company, price: m.drug.price, score: m.score, hit: m.hit })) });
    }
  }

  // If model returned 0 drugs but we have lines + enrichment, synthesize predictedDrugs from enrichment
  if ((!parsed.predictedDrugs || parsed.predictedDrugs.length===0) && enrichment.length>0) {
    const synthesized = enrichment.slice(0,6).map(e=> {
      const top = e.candidates[0];
      return {
        name: top.name,
        fragment: e.query,
        dose: "",
        frequency: "",
        confidence: top.score >=0.85 ? "عالي" : top.score>=0.65 ? "متوسط" : "منخفض",
        reason: `مطابقة تلقائية ${Math.round(top.score*100)}% مع ${top.name} — ${top.hit}`,
        candidates: e.candidates
      };
    });
    parsed.predictedDrugs = synthesized;
    if (parsed.confidence === "منخفض" || !parsed.confidence) parsed.confidence = "متوسط";
  } else if (parsed.predictedDrugs && parsed.predictedDrugs.length>0) {
    // Attach candidates to existing predictions
    for (const d of parsed.predictedDrugs) {
      const q = d.fragment || d.name || "";
      const ms = findMatchesFull(q, 3);
      if (ms.length) {
        (d as any).candidates = ms.map(m=> ({ name: m.drug.name, arabic: m.drug.arabic, active: m.drug.active, company: m.drug.company, price: m.drug.price, score: m.score, hit: m.hit }));
        // Auto-correct name if DB has much better match (score >=0.90 and different)
        if (ms[0].score >= 0.90 && norm(ms[0].drug.name) !== norm(d.name)) {
          d.reason = (d.reason||"") + ` → صحح لـ ${ms[0].drug.name} (${Math.round(ms[0].score*100)}%)`;
          d.name = ms[0].drug.name;
          if (!d.arabicName) d.arabicName = ms[0].drug.arabic;
        }
      }
    }
  }

  // Always attach enrichment for Verification UI
  (parsed as any).drugEyeEnrichment = enrichment;
  (parsed as any).drugEyeTotalDB = loadFullDB().length;

  return parsed;
}

function postProcessParsed(parsed: any, isLab: boolean, rawContent: string): any {
  if (!parsed) return null;
  if (isLab && parsed.extractedLabs) {
    parsed.extractedLabs = parsed.extractedLabs.map((lab: any) => {
      let val = String(lab.value ?? "").trim();
      val = val.replace(/[٠-٩]/g, (d: string) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
      if (/^[\d.,Ool\s]+$/.test(val)) val = val.replace(/O/g, "0").replace(/o/g, "0").replace(/l/g, "1").replace(/\s/g, "");
      val = val.replace(",", ".");
      return { ...lab, value: val };
    });
    return parsed;
  }
  if (!isLab && parsed.predictedDrugs && Array.isArray(parsed.predictedDrugs)) {
    // Light filter: remove obvious garbage
    parsed.predictedDrugs = parsed.predictedDrugs.filter((d:any)=>{
      const n=(d.name||"").trim();
      if(!n || n.length<3) return false;
      if(/غير واضح|غير معروف/i.test(n)) return false;
      if(/^(CANA|Gunny|Arf|Fein|RETRY|IMA|Vai|gap|basso)$/i.test(n)) return false;
      return true;
    });
    // Known fixes for common Egyptian trio (keep if transcription contains them)
    const trans = (parsed.transcribedText || rawContent || "").toLowerCase();
    const knownFix: Record<string,string> = {
      influvac:"Influvac", vaxigrip:"Vaxigrip", vidrop:"Vidrop", pravotin:"Pravotin",
      vonaspire:"Vonaspire 20", constipride:"Constipride 2mg", spasmodigestin:"Spasmodigestin",
      carvid:"Carvid 6.25", tores:"Tores 40", eraloner:"Eraloner 25", empacoza:"Empacoza 10", atoreza:"Atoreza 10/10", examide:"Examide 10"
    };
    for (const [key, correct] of Object.entries(knownFix)) {
      if (trans.includes(key) && !parsed.predictedDrugs.some((d:any)=> norm(d.name).includes(key))) {
        parsed.predictedDrugs.push({ name: correct, fragment: key, confidence:"متوسط", reason:`تكملة: النص يحتوي ${key}` });
      }
    }
    if (parsed.predictedDrugs.length > 8) {
      const order: Record<string,number> = { "عالي":3, "متوسط":2, "منخفض":1 };
      parsed.predictedDrugs.sort((a:any,b:any)=> (order[b.confidence]||0)-(order[a.confidence]||0));
      parsed.predictedDrugs = parsed.predictedDrugs.slice(0,8);
    }
  }
  // === Drug Eye enrichment (06 Drug Matching) ===
  try { parsed = enrichWithDrugEye(parsed, rawContent); } catch(e){ console.warn("[drug-eye-enrich-fail]", e); }
  return parsed;
}

export async function POST(req: NextRequest) {
  try {
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    if (!groqKey && !geminiKey) {
      return NextResponse.json({ error: "لا يوجد مفتاح Vision — أضف GEMINI_API_KEY أو GROQ_API_KEY في Vercel → Settings → Environment Variables" }, { status: 500 });
    }

    const form = await req.formData();
    const file = form.get("image") as File | null;
    const rawText = form.get("text") as string | null;
    const typeParam = (form.get("type") as string) || (form.get("mode") as string) || "rx";
    const isLab = typeParam === "lab";

    if (file && file.size > 0) {
      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: "الصورة كبيرة جداً (أقصى 10MB) — صغّرها" }, { status: 400 });
      }
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mime = file.type || "image/jpeg";
      const dataUrl = `data:${mime};base64,${base64}`;
      const prompt = isLab ? PROMPT_LAB : PROMPT_RX;

      let lastErr = "";
      let lastContent = "";

      // Priority 1: Gemini (AQ.. is new Google AI Studio format, AIza.. is old — both valid)
      const geminiLooksValid = geminiKey && geminiKey.length > 20;
      if (geminiKey && geminiLooksValid) {
        for (const model of GEMINI_MODELS) {
          try {
            const out = await callGeminiVision(geminiKey, model, prompt, base64, mime, isLab);
            if (!out) continue;
            lastContent = out.content;
            let parsed = extractJson(out.content);
            if (!parsed) {
              parsed = isLab
                ? { transcribedText: out.content, correctedText: out.content, extractedLabs: [], confidence: "منخفض", warnings: ["عرض النص الخام — لم يتم استخراج JSON"], summary: "" }
                : { transcribedText: out.content, correctedText: out.content, predictedDrugs: [], confidence: "منخفض", warnings: ["عرض النص الخام"] };
            }
            parsed = postProcessParsed(parsed, isLab, out.content);
            return NextResponse.json({
              ok: true, model: out.model, provider: "gemini", type: isLab ? "lab" : "rx",
              raw: out.content, parsed, transcribedText: parsed?.transcribedText ?? out.content, correctedText: parsed?.correctedText ?? out.content,
            });
          } catch (e: any) {
            lastErr = e?.message ?? String(e);
            if (/model|not_found|decommissioned/i.test(lastErr)) continue;
            if (/fetch|network|abort|timeout/i.test(lastErr)) continue;
            continue;
          }
        }
      } // gemini invalid case handled by geminiLooksValid above

      // Priority 2: Groq Vision
      if (groqKey) {
        for (const model of GROQ_MODELS) {
          try {
            const out = await callGroqVision(groqKey, model, prompt, dataUrl, isLab);
            if (!out) continue;
            lastContent = out.content;
            let parsed = extractJson(out.content);
            if (!parsed) {
              // Fallback: treat whole content as transcription and enrich locally
              parsed = isLab
                ? { transcribedText: out.content, correctedText: out.content, extractedLabs: [], confidence: "منخفض", warnings: ["عرض النص الخام"], summary: "" }
                : { transcribedText: out.content, correctedText: out.content, predictedDrugs: [], confidence: "متوسط", warnings: [] };
              // Try to split lines as pseudo drugs
              if (!isLab) {
                const lines = splitPrescriptionLines(out.content).slice(0,6);
                if (lines.length) {
                  parsed.predictedDrugs = lines.map(l=> ({ name: l.slice(0,60), fragment:l, confidence:"منخفض", reason:"من النص الخام مباشرة" }));
                }
              }
            }
            parsed = postProcessParsed(parsed, isLab, out.content);
            return NextResponse.json({
              ok: true, model: out.model, provider: "groq", type: isLab ? "lab" : "rx",
              raw: out.content, parsed, transcribedText: parsed?.transcribedText ?? out.content, correctedText: parsed?.correctedText ?? out.content,
            });
          } catch (e: any) {
            lastErr = e?.message ?? String(e);
            if (/model|not_found|decommissioned/i.test(lastErr)) continue;
            if (/fetch|network|abort|timeout/i.test(lastErr)) continue;
            throw e;
          }
        }
      }

      console.error("[vision-all-failed]", lastErr, lastContent?.slice(0,500));
      // Even on failure, try to return enrichment from raw OCR if any
      let emergencyParsed:any = null;
      if (lastContent) {
        try {
          const lines = splitPrescriptionLines(lastContent);
          if (lines.length) {
            emergencyParsed = { transcribedText: lastContent, correctedText: lastContent, predictedDrugs: [], confidence:"منخفض", warnings:["محاولة طوارئ محلية"] };
            emergencyParsed = postProcessParsed(emergencyParsed, isLab, lastContent);
          }
        } catch {}
      }
      if (emergencyParsed?.predictedDrugs?.length) {
        return NextResponse.json({ ok:true, provider:"emergency-local", type: isLab?"lab":"rx", raw:lastContent, parsed: emergencyParsed, transcribedText: emergencyParsed.transcribedText, correctedText: emergencyParsed.correctedText });
      }
      const friendly = lastErr.includes("429") || /quota|rate/i.test(lastErr) ? "الخدمة مشغولة (كوتا) — حاول بعد دقيقة"
        : /401|403|auth|api.?key|permission/i.test(lastErr) ? "مفتاح الخدمة يحتاج تحديث — تواصل مع الإدارة"
        : /timeout|abort/i.test(lastErr) ? "الاستجابة بطيئة — حاول صورة أوضح وأقرب"
        : "تعذر القراءة — حاول صورة أوضح بإضاءة جيدة، أو اكتب سطر واحد وسيكمل الأوتو";
      // Load DB count for message
      let dbCount = 0; try{ dbCount = loadFullDB().length; }catch{}
      return NextResponse.json({ ok:false, error: friendly, details: lastErr.slice(0,700), parsed: { transcribedText:lastContent||"", correctedText:"", predictedDrugs:[], confidence:"منخفض", warnings:[friendly, dbCount?`قاعدة مصر ${dbCount} دواء جاهزة للمطابقة بعد نجاح OCR`:""], drugEyeTotalDB: dbCount }, provider:"none" }, { status: 200 });
    }

    if (rawText) {
      return NextResponse.json({ error: "استخدم /api/ocr-correct للنصوص — هذا المسار للصور فقط" }, { status: 400 });
    }

    return NextResponse.json({ error: "ابعت صورة (image) — الحقل المطلوب: image" }, { status: 400 });
  } catch (e: any) {
    console.error("[ocr-vision]", e);
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي في قراءة الصورة" }, { status: 500 });
  }
}
