export type EgyptDrug = {
  id: string;
  tradeEn: string;
  tradeAr?: string;
  generic: string;
  actives: string;
  strength: string;
  form: string;
  manufacturer: string;
  regStatus: string;
  altSpellings: string[];
  source: string;
};

export const EGYPT_DRUGS: EgyptDrug[] = [
  { id: "EG001", tradeEn: "Augmentin 1g", tradeAr: "أوجمنتين 1جم", generic: "Amoxicillin + Clavulanic acid", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "GSK / EIPICO", regStatus: "مسجل EDA", altSpellings: ["Augmntin","Ogmantin","Augmentine","Augmentin"], source: "EDA" },
  { id: "EG002", tradeEn: "Hibiotic 1g", tradeAr: "هيبيوتك 1جم", generic: "Amoxicillin + Clavulanate", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Hibiotic","Hibiotc","Hebiotic"], source: "EDA" },
  { id: "EG003", tradeEn: "Curam 1g", tradeAr: "كيورام 1جم", generic: "Amoxicillin/Clavulanate", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "Sandoz", regStatus: "مسجل EDA", altSpellings: ["Curam","Cuarm","Curamm"], source: "EDA" },
  { id: "EG004", tradeEn: "Panadol Extra", tradeAr: "بنادول إكسترا", generic: "Paracetamol + Caffeine", actives: "500/65mg", strength: "500mg", form: "أقراص", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Panadol Extra","Panadol","Panadoll","Banadol"], source: "EDA" },
  { id: "EG005", tradeEn: "Cetal 500", tradeAr: "سيتال 500", generic: "Paracetamol", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Cetal","Cetall","Sital"], source: "EDA" },
  { id: "EG006", tradeEn: "Paramol", tradeAr: "بارامول", generic: "Paracetamol", actives: "500mg", strength: "500mg", form: "شراب/أقراص", manufacturer: "Pharco", regStatus: "مسجل EDA", altSpellings: ["Paramol","Paramal","Barmol"], source: "EDA" },
  { id: "EG007", tradeEn: "Brufen 400", tradeAr: "بروفين 400", generic: "Ibuprofen", actives: "400mg", strength: "400mg", form: "أقراص", manufacturer: "Abbott / Kahira", regStatus: "مسجل EDA", altSpellings: ["Brufen","Brofen","Burfen"], source: "EDA" },
  { id: "EG008", tradeEn: "Cataflam 50", tradeAr: "كتافلام 50", generic: "Diclofenac potassium", actives: "50mg", strength: "50mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Cataflam","Kataflam","Cataflm"], source: "EDA" },
  { id: "EG009", tradeEn: "Voltaren 75", tradeAr: "فولتارين 75", generic: "Diclofenac sodium", actives: "75mg", strength: "75mg", form: "أقراص/حقن", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Voltaren","Voltren","Foltaren"], source: "EDA" },
  { id: "EG010", tradeEn: "Zithromax 500", tradeAr: "زيثروماكس 500", generic: "Azithromycin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Zithromax","Zithromx","Zitromax"], source: "EDA" },
  { id: "EG011", tradeEn: "Xithrone 500", tradeAr: "زيثرون 500", generic: "Azithromycin", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Pharaonia", regStatus: "مسجل EDA", altSpellings: ["Xithrone","Zithrone","Xithron"], source: "EDA" },
  { id: "EG012", tradeEn: "Flagyl 500", tradeAr: "فلاجيل 500", generic: "Metronidazole", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Flagyl","Flagil","Flajyl"], source: "EDA" },
  { id: "EG013", tradeEn: "Amrizole 500", tradeAr: "أمريزول 500", generic: "Metronidazole", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Amrizole","Amryzole","Amerizol"], source: "EDA" },
  { id: "EG014", tradeEn: "Cipralex 10", tradeAr: "سيبرالكس 10", generic: "Escitalopram", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Lundbeck", regStatus: "مسجل EDA", altSpellings: ["Cipralex","Ciprelex","Sepralex"], source: "EDA" },
  { id: "EG015", tradeEn: "Concor 5", tradeAr: "كونكور 5", generic: "Bisoprolol", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Merck", regStatus: "مسجل EDA", altSpellings: ["Concor","Konkor","Concorr"], source: "EDA" },
  { id: "EG016", tradeEn: "Norvasc 5", tradeAr: "نورفاسك 5", generic: "Amlodipine", actives: "5mg", strength: "5mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Norvasc","Norvask","Novasca"], source: "EDA" },
  { id: "EG017", tradeEn: "Lipitor 20", tradeAr: "ليبيتور 20", generic: "Atorvastatin", actives: "20mg", strength: "20mg", form: "أقراص", manufacturer: "Pfizer", regStatus: "مسجل EDA", altSpellings: ["Lipitor","Lipitore","Lebitor"], source: "EDA" },
  { id: "EG018", tradeEn: "Galvus 50", tradeAr: "جالفوس 50", generic: "Vildagliptin", actives: "50mg", strength: "50mg", form: "أقراص", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Galvus","Galvos","Jalvus"], source: "EDA" },
  { id: "EG019", tradeEn: "Janumet 50/1000", tradeAr: "جانوميت", generic: "Sitagliptin/Metformin", actives: "50/1000mg", strength: "50/1000mg", form: "أقراص", manufacturer: "MSD", regStatus: "مسجل EDA", altSpellings: ["Janumet","Janumett","Genumet"], source: "EDA" },
  { id: "EG020", tradeEn: "Ventolin inhaler", tradeAr: "فنتولين بخاخ", generic: "Salbutamol", actives: "100mcg/dose", strength: "100mcg", form: "بخاخ", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Ventolin","Fentolin","Ventalin"], source: "EDA" },
  { id: "EG021", tradeEn: "Otrivin drops", tradeAr: "أوتريفين نقط", generic: "Xylometazoline", actives: "0.1%", strength: "0.1%", form: "نقط أنف", manufacturer: "Novartis", regStatus: "مسجل EDA", altSpellings: ["Otrivin","Otrevin","Otriven"], source: "EDA" },
  { id: "EG022", tradeEn: "Buscopan", tradeAr: "بسكوبان", generic: "Hyoscine butylbromide", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Sanofi", regStatus: "مسجل EDA", altSpellings: ["Buscopan","Bascopan","Buscapan"], source: "EDA" },
  { id: "EG023", tradeEn: "Spasmofree", tradeAr: "سبازموفري", generic: "Timonium + Paracetamol", actives: "—", strength: "—", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Spasmofree","Spasmo","Spasmofre"], source: "EDA" },
  { id: "EG024", tradeEn: "Antalxin", tradeAr: "أنتالكسين", generic: "Naproxen", actives: "500mg", strength: "500mg", form: "أقراص", manufacturer: "EIPICO", regStatus: "مسجل EDA", altSpellings: ["Antalxin","Antalksen","Antalxine"], source: "EDA" },
  { id: "EG025", tradeEn: "Augmentin syrup 457", tradeAr: "أوجمنتين شراب", generic: "Amoxicillin/Clavulanate", actives: "400/57mg/5ml", strength: "457mg/5ml", form: "شراب", manufacturer: "GSK", regStatus: "مسجل EDA", altSpellings: ["Augmentin syrup","Ogmetin"], source: "EDA" },
  { id: "EG026", tradeEn: "Megamox 1g", tradeAr: "ميجاموكس 1جم", generic: "Amoxicillin/Clavulanate", actives: "875/125mg", strength: "1g", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Megamox","Migamox","MegaMox"], source: "EDA" },
  { id: "EG027", tradeEn: "Histazine", tradeAr: "هيستازين", generic: "Cetirizine", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "Amoun", regStatus: "مسجل EDA", altSpellings: ["Histazine","Histazin","Hestazine"], source: "EDA" },
  { id: "EG028", tradeEn: "Zyrtec", tradeAr: "زيرتك", generic: "Cetirizine", actives: "10mg", strength: "10mg", form: "أقراص", manufacturer: "UCB", regStatus: "مسجل EDA", altSpellings: ["Zyrtec","Zertek","Zirtec"], source: "EDA" },
  { id: "EG029", tradeEn: "Controloc 40", tradeAr: "كونترولوك 40", generic: "Pantoprazole", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "Takeda", regStatus: "مسجل EDA", altSpellings: ["Controloc","Contorloc","Controlock"], source: "EDA" },
  { id: "EG030", tradeEn: "Nexium 40", tradeAr: "نيكسيوم 40", generic: "Esomeprazole", actives: "40mg", strength: "40mg", form: "أقراص", manufacturer: "AstraZeneca", regStatus: "مسجل EDA", altSpellings: ["Nexium","Nexum","Naxium"], source: "EDA" },
];

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i-1].toLowerCase() === b[j-1].toLowerCase() ? 0 : 1;
      dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+cost);
    }
  }
  return dp[m][n];
}
export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const max = Math.max(a.length, b.length);
  if (max===0) return 1;
  return 1 - levenshtein(a,b)/max;
}
export function normalizeToken(s: string): string {
  return s.trim().toLowerCase().replace(/[\u0640\u064B-\u0652]/g,'').replace(/\s+/g,' ');
}
export type Match = { drug: EgyptDrug; score: number; by: "exact"|"fuzzy"|"phonetic"|"alt"; hit: string };

export function findMatches(fragment: string, top=5): Match[] {
  const q = normalizeToken(fragment);
  if (!q || q.length < 2) return [];
  const out: Match[] = [];
  for (const d of EGYPT_DRUGS) {
    const candidates = [d.tradeEn, d.tradeAr||"", d.generic, ...d.altSpellings];
    let best = 0; let bestHit=""; let by:"exact"|"fuzzy"|"phonetic"|"alt"="fuzzy";
    for (const cand of candidates) {
      if (!cand) continue;
      const c = normalizeToken(cand);
      if (c === q) { best=1; bestHit=cand; by="exact"; break; }
      const sim = similarity(q,c);
      if (sim > best) { best=sim; bestHit=cand; by = d.altSpellings.includes(cand) ? "alt" : "fuzzy"; }
      // substring bonus
      if (c.includes(q) && q.length>=3) {
        const subScore = 0.7 + (q.length / c.length)*0.3;
        if (subScore > best) { best=subScore; bestHit=cand; by="fuzzy"; }
      }
    }
    if (best >= 0.55) out.push({ drug: d, score: Math.round(best*100)/100, by, hit: bestHit });
  }
  return out.sort((a,b)=> b.score - a.score).slice(0, top);
}
