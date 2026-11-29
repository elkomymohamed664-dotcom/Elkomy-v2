import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const key = process.env.GROQ_API_KEY;
  const diagnostics: any = {
    hasGroqKey: !!key,
    keyPrefix: key ? key.slice(0, 12) + "..." : null,
    keyLength: key?.length ?? 0,
    groqConnectivity: "pending",
    modelTest: null,
    error: null,
  };

  if (!key) {
    return NextResponse.json({ ok: false, diagnostics, hint: "GROQ_API_KEY مش موجود في Vercel env" });
  }

  // test Groq connectivity from Vercel server (not from sandbox)
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 50,
        messages: [{ role: "user", content: "قل hello فقط" }],
      }),
    });
    const text = await res.text();
    if (!res.ok) {
      diagnostics.groqConnectivity = "error";
      diagnostics.error = `Groq ${res.status}: ${text.slice(0, 600)}`;
      return NextResponse.json({ ok: false, diagnostics });
    }
    const data = JSON.parse(text);
    diagnostics.groqConnectivity = "ok";
    diagnostics.modelTest = data?.choices?.[0]?.message?.content?.slice(0, 200) ?? null;
    return NextResponse.json({ ok: true, diagnostics });
  } catch (e: any) {
    diagnostics.groqConnectivity = "error";
    diagnostics.error = e?.message ?? String(e);
    return NextResponse.json({ ok: false, diagnostics });
  }
}
