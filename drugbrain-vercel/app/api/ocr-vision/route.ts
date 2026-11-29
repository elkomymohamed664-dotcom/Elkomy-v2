import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 45;

const VISION_MODELS = [
  "meta-llama/llama-4-maverick-17b-128e-instruct",
  "meta-llama/llama-4-scout-17b-16e-instruct",
];

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "GROQ_API_KEY مش موجود" }, { status: 500 });

    const form = await req.formData();
    const file = form.get("image") as File | null;
    const rawText = form.get("text") as string | null;

    // Mode 1: Image via Vision
    if (file && file.size > 0) {
      if (file.size > 8 * 1024 * 1024) {
        return NextResponse.json({ error: "الصورة كبيرة جداً (أقصى 8MB)" }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mime = file.type || "image/jpeg";
      const dataUrl = `data:${mime};base64,${base64}`;

      const prompt = `أنت صيدلي خبير في قراءة روشتات خط اليد العربي والإنجليزي الوحش جداً.
هذه صورة روشتة. اقرأها بحذر شديد:

المطلوب JSON فقط (بدون أي كلام خارجه):
{
  "transcribedText": "النص الحرفي كما هو مكتوب في الروشتة سطر بسطر (حافظ على الأرقام والجرعات)",
  "correctedText": "النص المصحح إملائياً مع تصحيح أسماء الأدوية",
  "predictedDrugs": [
    {"name": "الاسم العلمي بالإنجليزي", "arabicName": "الاسم العربي إن وجد", "dose": "الجرعة", "frequency": "التكرار", "confidence": "عالي/متوسط/منخفض", "reason": "ليه توقعته"}
  ],
  "confidence": "عالي/متوسط/منخفض",
  "warnings": ["ملاحظات لو جزء غير مقروء"]
}

مهم: حتى لو الخط بايظ خالص، حاول تتوقع. لا تترك predictedDrugs فارغ إلا لو الصورة فعلاً لا تحتوي على أي دواء.`;

      let lastErr = "";
      for (const model of VISION_MODELS) {
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              temperature: 0.1,
              max_tokens: 2000,
              messages: [
                {
                  role: "user",
                  content: [
                    { type: "text", text: prompt },
                    { type: "image_url", image_url: { url: dataUrl } },
                  ],
                },
              ],
            }),
          });

          if (!res.ok) {
            lastErr = await res.text();
            if (/model|not_found|decommissioned/i.test(lastErr)) continue;
            throw new Error(`Groq Vision ${res.status}: ${lastErr.slice(0, 400)}`);
          }

          const data = await res.json();
          const content: string = data?.choices?.[0]?.message?.content ?? "";
          // Extract JSON
          let parsed: any = null;
          try {
            const m = content.match(/\{[\s\S]*\}/);
            if (m) parsed = JSON.parse(m[0]);
          } catch {}

          return NextResponse.json({
            ok: true,
            model,
            raw: content,
            parsed,
            transcribedText: parsed?.transcribedText ?? content,
          });
        } catch (e: any) {
          lastErr = e?.message ?? String(e);
          if (/model|not_found/i.test(lastErr)) continue;
          throw e;
        }
      }
      return NextResponse.json({ error: `كل موديلات Vision فشلت: ${lastErr.slice(0,600)}` }, { status: 500 });
    }

    // Mode 2: Text correction fallback (for Tesseract output)
    if (rawText) {
      return NextResponse.json({ error: "استخدم /api/ocr-correct للنصوص" }, { status: 400 });
    }

    return NextResponse.json({ error: "ابعت image أو text" }, { status: 400 });
  } catch (e: any) {
    console.error("[ocr-vision]", e);
    return NextResponse.json({ error: e?.message ?? "خطأ داخلي" }, { status: 500 });
  }
}
