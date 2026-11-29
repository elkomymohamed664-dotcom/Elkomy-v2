import knowledge from "@/data/knowledge.json";

interface Chunk {
  source: string;
  text: string;
}

const CHUNKS = knowledge as Chunk[];

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "for", "is", "are",
  "what", "how", "when", "does", "do", "can", "should", "with", "on",
  "at", "by", "from", "this", "that", "it", "as", "be", "was", "were",
  "من", "في", "على", "إلى", "عن", "مع", "ما", "هو", "هي", "كان",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

/**
 * بحث بسيط بالكلمات المفتاحية في قاعدة الكتب (بديل خفيف لـ FAISS على Vercel).
 * يرجع أفضل 3 مقاطع مع المصدر.
 */
export function searchKnowledge(query: string, topK = 3): { source: string; text: string }[] {
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];

  const scored = CHUNKS.map((chunk) => {
    const lower = chunk.text.toLowerCase();
    let score = 0;
    for (const tok of qTokens) {
      // تكرار الكلمة
      let idx = 0;
      while (true) {
        const found = lower.indexOf(tok, idx);
        if (found === -1) break;
        score += 2;
        idx = found + tok.length;
      }
      // كلمة كاملة في العنوان/بداية المقطع = وزن أعلى
      if (lower.startsWith(tok)) score += 3;
    }
    return { chunk, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored.map((x) => x.chunk);
}

export function buildContext(query: string): string {
  const hits = searchKnowledge(query, 3);
  if (!hits.length) return "";
  return hits
    .map((h) => `[${h.source}]\n${h.text.slice(0, 1200)}`)
    .join("\n\n---\n\n");
}
