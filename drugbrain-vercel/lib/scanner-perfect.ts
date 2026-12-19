// DrugBrain Perfect Scanner — Stage 02-03: multi-crop + ensemble
// For landline-phone worst quality: 3 variants, voting, 27k matching

export type ScanVariant = "original" | "enhanced" | "ultra-crop";

export function variantLabel(v: ScanVariant){
  return v==="original" ? "أصلية" : v==="enhanced" ? "محسنة 3200px" : "مقصوصة ultra";
}

// Generates 3 canvas variants client-side via existing preprocessImage + crop
// Server will receive each as separate Vision call and vote
