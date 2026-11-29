import knowledge from "@/data/knowledge.json";

interface Chunk { source: string; text: string; }
const CHUNKS = knowledge as Chunk[];

const STOPWORDS = new Set([
  "the","a","an","and","or","of","to","in","for","is","are","what","how","when","does","do","can","should","with","on","at","by","from","this","that","it","as","be","was","were",
  "من","في","على","إلى","عن","مع","ما","هو","هي","كان","عن","الى",
]);

const AR_MAP: Record<string,string> = {
  "بنادول":"paracetamol acetaminophen","بندول":"paracetamol","باراسيتامول":"paracetamol",
  "اسبرين":"aspirin","وارفارين":"warfarin","هيبارين":"heparin","بروفين":"ibuprofen",
  "اموكسيسيلين":"amoxicillin","بنسلين":"penicillin","انسولين":"insulin",
  "جرعة":"dose dosage","تفاعل":"interaction","تعارض":"interaction","تحليل":"lab test","تحاليل":"lab test",
  "روشتة":"prescription","دواء":"drug","أدوية":"drug",
};

function expandArabicQuery(text: string): string {
  let expanded = text;
  for (const [ar,en] of Object.entries(AR_MAP)) if (text.includes(ar)) expanded += " " + en;
  return expanded;
}

function tokenize(text: string): string[] {
  const expanded = expandArabicQuery(text);
  return expanded.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu," ").split(/\s+/).filter(w=>w.length>2 && !STOPWORDS.has(w));
}

// simple in-memory cache for repeated queries (5 min)
const cache = new Map<string,{hits:any[], ts:number}>();
const TTL = 5*60*1000;

export function searchKnowledge(query: string, topK=3) {
  const key = query.trim().toLowerCase().slice(0,120);
  const cached = cache.get(key);
  if (cached && Date.now()-cached.ts < TTL) return cached.hits;

  const qTokens = tokenize(query);
  if (!qTokens.length) return [];
  const lowerChunks = CHUNKS.map(c=>c.text.toLowerCase());
  const scored = CHUNKS.map((chunk,i)=>{
    const lower = lowerChunks[i];
    let score=0;
    for(const tok of qTokens){
      let idx=0, cnt=0;
      while(true){ const f=lower.indexOf(tok,idx); if(f===-1) break; cnt++; idx=f+tok.length; if(cnt>6) break; }
      score += Math.min(cnt,3)*2;
      if(lower.includes(tok)) score+=1;
    }
    return {chunk, score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,topK).map(x=>x.chunk);

  cache.set(key,{hits:scored, ts:Date.now()});
  // cap cache
  if(cache.size>80) { const k = cache.keys().next().value as string; if(k) cache.delete(k); }
  return scored;
}

export function buildContext(query: string): string {
  const hits = searchKnowledge(query, 3);
  if(!hits.length) return "";
  return hits.map(h=>`[${h.source}]\n${h.text.slice(0,1100)}`).join("\n\n---\n\n");
}
