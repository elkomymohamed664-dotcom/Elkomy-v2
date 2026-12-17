import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TEST_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "meta-llama/llama-4-maverick-17b-128e-instruct",
  "qwen/qwen3-32b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

export async function GET() {
  const key = process.env.GROQ_API_KEY;
  const diagnostics: any = {
    hasGroqKey: !!key,
    keyPrefix: key ? key.slice(0, 12) + "..." : null,
    keyLength: key?.length ?? 0,
    results: [] as any[],
  };

  if (!key) {
    return NextResponse.json({ ok: false, diagnostics, hint: "GROQ_API_KEY مش موجود" });
  }

  // جرّب كل الموديلات عشان نعرف إيه اللي شغال
  for (const model of TEST_MODELS) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, max_tokens: 20, messages: [{ role: "user", content: "hi" }] }),
      });
      const text = await res.text();
      if (res.ok) {
        diagnostics.results.push({ model, ok: true, sample: JSON.parse(text)?.choices?.[0]?.message?.content?.slice(0, 80) });
        diagnostics.workingModel = model;
        break;
      } else {
        diagnostics.results.push({ model, ok: false, error: text.slice(0, 300) });
      }
    } catch (e: any) {
      diagnostics.results.push({ model, ok: false, error: e?.message?.slice(0, 300) });
    }
  }

  // كمان هات لستة الموديلات المتاحة
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${key}` },
    });
    const txt = await res.text();
    if (res.ok) {
      const j = JSON.parse(txt);
      diagnostics.availableModels = (j.data ?? j).map((m: any) => m.id ?? m).slice(0, 20);
    } else {
      diagnostics.modelsError = txt.slice(0, 500);
    }
  } catch (e: any) {
    diagnostics.modelsError = e?.message;
  }

  const ok = diagnostics.results.some((r: any) => r.ok);
  return NextResponse.json({ ok, diagnostics });
}
