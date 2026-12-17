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
let NORM_CACHE: { n: string; a: string; nameNorm: string; arabicNorm: string }[] | null = null;

function getDataPath() {
  // Try multiple locations (Vercel build output vs dev)
  const candidates = [
    path.join(process.cwd(), "drugbrain-vercel/data/eg-drugs.json"),
    path.join(process.cwd(), "data/eg-drugs.json"),
    path.join(__dirname, "../data/eg-drugs.json"),
  ];
  for (const p of candidates) if (fs.existsSync(p)) return p;
  // fallback: process.cwd is drugbrain-vercel in Vercel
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
    console.warn("[eg-full] DB not found, fallback to empty", e);
    CACHE = [];
    return CACHE;
  }
}

function normalizeToken(s: string): string {
  return s.trim().toLowerCase().replace(/[\u0640\u064B-\u0652]/g, "").replace(/\s+/g, " ");
}

function getNormCache() {
  if (NORM_CACHE) return NORM_CACHE;
  const db = loadFullDB();
  NORM_CACHE = db.map((d) => ({
    n: normalizeToken(d.name),
    a: normalizeToken(d.arabic || ""),
    nameNorm: normalizeToken(d.name.split(" ")[0] + " " + d.name.split(" ").slice(1,2).join(" ")), // first 2 words
    arabicNorm: normalizeToken(d.arabic || ""),
  }));
  return NORM_CACHE!;
}

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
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
  // Fast pre-filter: if fragment length >=3, only consider drugs where first 3 letters appear somewhere
  const q3 = q.slice(0,3);
  for (let i=0;i<db.length;i++) {
    const d = db[i];
    const nc = normCache[i];
    // Quick skip: if fragment 3-gram not in name nor arabic, skip unless very short
    if (q.length >= 4 && !nc.n.includes(q3) && !nc.a.includes(q3)) {
      // still allow via active ingredient? keep strict for speed
      continue;
    }
    const candidates = [d.name, d.arabic||"", d.active||""];
    let best=0; let bestHit=""; let by:"exact"|"fuzzy"|"alt"="fuzzy";
    for (const cand of candidates) {
      if (!cand) continue;
      const c = normalizeToken(cand);
      if (c===q) { best=1; bestHit=cand; by="exact"; break; }
      const sim = similarity(q,c);
      if (sim > best) { best=sim; bestHit=cand; by="fuzzy"; }
      if (c.includes(q) && q.length>=3) {
        const subScore = 0.7 + (q.length / c.length)*0.3;
        if (subScore > best) { best=subScore; bestHit=cand; by="fuzzy"; }
      }
      // also check first two words exact
      const firstTwo = c.split(" ").slice(0,2).join(" ");
      if (firstTwo === q) { best=1; bestHit=cand; by="exact"; break; }
    }
    if (best >= 0.55) out.push({ drug: d, score: Math.round(best*100)/100, by, hit: bestHit });
  }
  return out.sort((a,b)=> b.score-a.score).slice(0, top);
}

// Helper for OCR validation: check if a drug name exists in full DB
export function existsInFullDB(name: string, threshold=0.80): boolean {
  const q = normalizeToken(name.split(" ")[0]); // first word
  if (!q) return false;
  const db = loadFullDB();
  const normCache = getNormCache();
  for (let i=0;i<db.length;i++) {
    const firstWord = normCache[i].n.split(" ")[0];
    if (firstWord === q) return true;
    if (similarity(q, firstWord) >= threshold) return true;
  }
  return false;
}

// Get full record by exact name
export function getByName(name: string): EgDrugFull | null {
  const q = normalizeToken(name);
  const db = loadFullDB();
  for (const d of db) if (normalizeToken(d.name)===q) return d;
  return null;
}
