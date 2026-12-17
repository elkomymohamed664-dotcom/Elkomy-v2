import { NextRequest, NextResponse } from "next/server";
import { findMatches, EGYPT_DRUGS } from "@/lib/egypt-drugs";

export async function POST(req: NextRequest) {
  try {
    const { fragment, top } = await req.json();
    if (!fragment || typeof fragment !== "string") return NextResponse.json({ error: "fragment مطلوب" }, { status: 400 });
    const matches = findMatches(fragment, top ?? 5);
    return NextResponse.json({ fragment, count: matches.length, matches: matches.map(m=>({ id: m.drug.id, tradeEn: m.drug.tradeEn, tradeAr: m.drug.tradeAr, generic: m.drug.generic, strength: m.drug.strength, form: m.drug.form, manufacturer: m.drug.manufacturer, score: m.score, by: m.by, hit: m.hit })), totalDB: EGYPT_DRUGS.length });
  } catch (e:any) { return NextResponse.json({ error: e?.message ?? "خطأ" }, { status: 500 }); }
}
export async function GET() {
  return NextResponse.json({ total: EGYPT_DRUGS.length, drugs: EGYPT_DRUGS.slice(0,20) });
}
