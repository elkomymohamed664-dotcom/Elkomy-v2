import fs from "fs";
import path from "path";

export type EgDrugFull = {
  id: number;
  name: string; // English trade
  arabic: string;
  active: string;
  company: string;
  price: string;
  oldprice?: string;
  barcode?: string;
  description?: string;
  uses?: string;
};

let CACHE: EgDrugFull[] | null = null;
let NORM_CACHE: { n: string; a: string; activeNorm: string }[] | null = null;

function getDataPath() {
  const candidates = [
    path.join(process.cwd(), "drugbrain-vercel/data/eg-drugs.json"),
    path.join(process.cwd(), "data/eg-drugs.json"),
    path.join(__dirname, "../data/eg-drugs.json"),
  ];
  for (const p of candidates) if (fs.existsSync(p)) return p;
  return path.join(process.cwd(), "data/eg-drugs.json");
}

export function loadFullDB(): EgDrugFull[] {
  if (CACHE) return CACHE;
  try {
    const p = getDataPath();
    const raw = fs.readFileSync(p, "utf-8");
    CACHE = JSON.parse(raw) as EgDrugFull[];
    return CACHE!;
  } catch (e) {
    console.warn("[eg-full] DB not found", e);
    CACHE = [];
    return CACHE;
  }
}

// Arabic normalization: unify alef, ya, ta marbuta, remove tatweel & diacritics
function normalizeToken(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\u0640\u064B-\u0652]/g, "") // tatweel + tashkil
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getNormCache() {
  if (NORM_CACHE) return NORM_CACHE;
  const db = loadFullDB();
  NORM_CACHE = db.map((d) => ({
    n: normalizeToken(d.name),
    a: normalizeToken(d.arabic || ""),
    activeNorm: normalizeToken(d.active || ""),
  }));
  return NORM_CACHE!;
}

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const c = a[i-1]===b[j-1]?0:1;
    dp[i][j]=Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+c);
  }
  return dp[m][n];
}
export function similarity(a:string,b:string){ if(!a||!b) return 0; const mx=Math.max(a.length,b.length); return mx?1-levenshtein(a,b)/mx:1; }

export type MatchFull = { drug: EgDrugFull; score: number; by: "exact"|"fuzzy"|"alt"; hit: string };

export function findMatchesFull(fragment: string, top=5): MatchFull[] {
  const q = normalizeToken(fragment);
  if (!q || q.length < 2) return [];
  const db = loadFullDB();
  const normCache = getNormCache();
  const out: MatchFull[] = [];
  const q3 = q.slice(0,3);
  const qWords = q.split(" ").filter(Boolean);
  const qFirst = qWords[0] || "";

  for (let i=0;i<db.length;i++) {
    const d = db[i];
    const nc = normCache[i];
    // Fast skip: q3 must appear in name/arabic/active or first letter match
    if (q.length >= 3 && q3.length===3) {
      if (!nc.n.includes(q3) && !nc.a.includes(q3) && !nc.activeNorm.includes(q3)) {
        // allow if first char matches and similarity possible for very short typo (e.g. carvid vs carvet)
        if (qFirst[0] !== nc.n.split(" ")[0]?.[0]) continue;
      }
    }
    const candidates = [d.name, d.arabic||"", d.active||""];
    let best=0; let bestHit=""; let by:"exact"|"fuzzy"|"alt"="fuzzy";
    for (const cand of candidates) {
      if (!cand) continue;
      const c = normalizeToken(cand);
      if (!c) continue;
      if (c===q) { best=1; bestHit=cand; by="exact"; break; }
      // exact first 2 words
      const firstTwo = c.split(" ").slice(0,2).join(" ");
      const qTwo = q.split(" ").slice(0,2).join(" ");
      if (firstTwo === qTwo && qTwo.length>=4) { best=0.95; bestHit=cand; by="exact"; break; }
      const sim = similarity(q,c);
      if (sim > best) { best=sim; bestHit=cand; by="fuzzy"; }
      // substring bonus (handles OCR fragments)
      if (c.includes(q) && q.length>=3) {
        const subScore = 0.72 + (q.length / c.length)*0.28;
        if (subScore > best) { best=subScore; bestHit=cand; by="fuzzy"; }
      }
      // word-level best
      const cWords = c.split(" ");
      for (const cw of cWords) {
        if (cw.length<3) continue;
        const ws = similarity(qFirst, cw);
        if (ws > 0.78 && ws > best) { best = ws*0.92; bestHit=cand; by="fuzzy"; }
      }
    }
    if (best >= 0.50) out.push({ drug: d, score: Math.round(best*100)/100, by, hit: bestHit });
  }
  return out.sort((a,b)=> b.score-a.score).slice(0, top);
}

export function existsInFullDB(name: string, threshold=0.80): boolean {
  const q = normalizeToken(name.split(" ")[0]);
  if (!q) return false;
  const db = loadFullDB();
  const normCache = getNormCache();
  for (let i=0;i<db.length;i++) {
    const firstWord = normCache[i].n.split(" ")[0];
    if (!firstWord) continue;
    if (firstWord === q) return true;
    if (similarity(q, firstWord) >= threshold) return true;
  }
  return false;
}

export function getByName(name: string): EgDrugFull | null {
  const q = normalizeToken(name);
  const db = loadFullDB();
  for (const d of db) if (normalizeToken(d.name)===q) return d;
  return null;
}

// Helper: split prescription lines intelligently
export function splitPrescriptionLines(text: string): string[] {
  return text.split(/[\n\r]+|•|·|●|^\s*\d+[\.\)]\s*|;\s*/).map(s=>s.trim()).filter(s=> s.length>=2);
}
