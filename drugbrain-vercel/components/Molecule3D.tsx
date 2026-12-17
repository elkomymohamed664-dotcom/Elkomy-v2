"use client";
import { useEffect, useRef, useState } from "react";

export type Atom = { el: string; x: number; y: number; z: number; color: string; r?: number; label?: string };
export type Bond = { a: number; b: number; order?: number };
export type Molecule = { name: string; ar: string; formula: string; atoms: Atom[]; bonds: Bond[]; groups: string[]; moa: string; receptor: string };

export const MOLECULES: Molecule[] = [
  {
    name: "Paracetamol", ar: "باراسيتامول", formula: "C₈H₉NO₂",
    atoms: [
      { el: "C", x: -2, y: 0, z: 0, color: "#a1a1aa", r: 18 }, { el: "C", x: -1, y: 1, z: 0.2, color: "#a1a1aa", r: 18 },
      { el: "C", x: 0, y: 1.5, z: 0, color: "#a1a1aa", r: 18 }, { el: "C", x: 1, y: 0.8, z: 0.3, color: "#a1a1aa", r: 18 },
      { el: "C", x: 1, y: -0.8, z: -0.1, color: "#a1a1aa", r: 18 }, { el: "C", x: 0, y: -1.5, z: 0, color: "#a1a1aa", r: 18 },
      { el: "O", x: -3.2, y: 0, z: 0.2, color: "#ef4444", r: 16, label: "OH" }, { el: "N", x: 0, y: 2.8, z: 0.5, color: "#3b82f6", r: 16, label: "NH" },
      { el: "C", x: 0.2, y: 4, z: 0.6, color: "#a1a1aa", r: 18 }, { el: "O", x: 1.3, y: 4.6, z: 0.8, color: "#ef4444", r: 15 },
    ],
    bonds: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 5, b: 0 }, { a: 0, b: 6 }, { a: 2, b: 7 }, { a: 7, b: 8 }, { a: 8, b: 9 }],
    groups: ["Phenol (OH على حلقة)", "Amide (NHCOCH₃)", "Aromatic ring"],
    moa: "يثبط COX مركزياً · يقلل البروستاغلاندين في CNS · مسكن وخافض حرارة غير مضاد التهاب قوي",
    receptor: "COX-2/CNS · تفاعل مع موقع Peroxidase",
  },
  {
    name: "Aspirin", ar: "أسبرين", formula: "C₉H₈O₄",
    atoms: [
      { el: "C", x: -2.2, y: 0, z: 0, color: "#a1a1aa", r: 18 }, { el: "C", x: -1.2, y: 1, z: 0.2, color: "#a1a1aa", r: 18 },
      { el: "C", x: 0, y: 1.4, z: 0, color: "#a1a1aa", r: 18 }, { el: "C", x: 1, y: 0.6, z: 0.3, color: "#a1a1aa", r: 18 },
      { el: "C", x: 0.8, y: -0.9, z: 0, color: "#a1a1aa", r: 18 }, { el: "C", x: -0.6, y: -1.3, z: 0, color: "#a1a1aa", r: 18 },
      { el: "O", x: 0, y: 2.7, z: 0.4, color: "#ef4444", r: 16 }, { el: "C", x: 0.6, y: 3.8, z: 0.6, color: "#a1a1aa", r: 18 }, { el: "O", x: 1.7, y: 4.2, z: 0.9, color: "#ef4444", r: 14 }, { el: "O", x: 0.2, y: 4.8, z: 0.7, color: "#ef4444", r: 14 },
      { el: "O", x: -3.4, y: 0, z: 0.1, color: "#ef4444", r: 16 }, { el: "C", x: -4.4, y: 0.6, z: 0.2, color: "#a1a1aa", r: 18 }, { el: "O", x: -5.2, y: 1.2, z: 0.4, color: "#ef4444", r: 14 },
    ],
    bonds: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 5, b: 0 }, { a: 2, b: 6 }, { a: 6, b: 7 }, { a: 7, b: 8 }, { a: 7, b: 9 }, { a: 0, b: 10 }, { a: 10, b: 11 }, { a: 10, b: 12 }],
    groups: ["Acetyl ester", "Carboxylic acid", "Aromatic"],
    moa: "أسيتلة COX-1 غير عكوسة · يمنع Thromboxane A₂ · مضاد صفيحات دائم",
    receptor: "Ser530 في COX-1 · قناة Hydrophobic",
  },
  {
    name: "Amoxicillin", ar: "أموكسيسيلين", formula: "C₁₆H₁₉N₃O₅S",
    atoms: [
      { el: "C", x: -2, y: 0, z: 0, color: "#a1a1aa", r: 17 }, { el: "C", x: -1, y: 1, z: 0.3, color: "#a1a1aa", r: 17 },
      { el: "S", x: 0.2, y: 1.8, z: 0.6, color: "#eab308", r: 18 }, { el: "C", x: 1.6, y: 1.2, z: 0.4, color: "#a1a1aa", r: 17 },
      { el: "C", x: 1.8, y: -0.2, z: 0, color: "#a1a1aa", r: 17 }, { el: "N", x: 0.6, y: -0.8, z: -0.2, color: "#3b82f6", r: 16 },
      { el: "C", x: -0.5, y: -0.2, z: -0.3, color: "#a1a1aa", r: 17 }, { el: "O", x: -3.2, y: 0, z: 0.2, color: "#ef4444", r: 15 },
      { el: "N", x: -0.6, y: 2.6, z: 0.8, color: "#3b82f6", r: 16 }, { el: "C", x: 2.8, y: 2, z: 0.9, color: "#a1a1aa", r: 17 }, { el: "O", x: 3.8, y: 2.4, z: 1.1, color: "#ef4444", r: 15 },
      { el: "C", x: 3.6, y: -1, z: -0.2, color: "#a1a1aa", r: 18 }, { el: "C", x: 4.8, y: -1.4, z: -0.4, color: "#a1a1aa", r: 18 }, { el: "O", x: 5.6, y: -0.6, z: -0.3, color: "#ef4444", r: 15 },
    ],
    bonds: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 5, b: 6 }, { a: 6, b: 0 }, { a: 0, b: 7 }, { a: 1, b: 8 }, { a: 3, b: 9 }, { a: 9, b: 10 }, { a: 4, b: 11 }, { a: 11, b: 12 }, { a: 11, b: 13 }],
    groups: ["Beta-lactam (4-membered)", "Thiazolidine", "Phenol + Amino"],
    moa: "يرتبط PBPs · يمنع تصنيع جدار البكتيريا · مبيد للبكتيريا",
    receptor: "PBP Transpeptidase · موقع Ser403",
  },
  {
    name: "Atorvastatin", ar: "أتورفاستاتين", formula: "C₃₃H₃₅FN₂O₅",
    atoms: [
      { el: "C", x: -2.5, y: 0, z: 0, color: "#a1a1aa", r: 16 }, { el: "C", x: -1.5, y: 0.9, z: 0.3, color: "#a1a1aa", r: 16 },
      { el: "C", x: -0.2, y: 0.6, z: 0.5, color: "#a1a1aa", r: 16 }, { el: "N", x: 0.8, y: 1.2, z: 0.7, color: "#3b82f6", r: 15 },
      { el: "C", x: 1.6, y: 0.3, z: 0.4, color: "#a1a1aa", r: 16 }, { el: "F", x: -3.8, y: 0, z: 0.2, color: "#22c55e", r: 14, label: "F" },
      { el: "O", x: -1.2, y: -1.1, z: -0.2, color: "#ef4444", r: 15 }, { el: "C", x: 2.8, y: -0.4, z: 0, color: "#a1a1aa", r: 16 }, { el: "O", x: 3.6, y: -1.3, z: -0.2, color: "#ef4444", r: 15 },
    ],
    bonds: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 7 }, { a: 0, b: 5 }, { a: 0, b: 6 }, { a: 4, b: 8 }],
    groups: ["Pyrrole core", "Fluorophenyl", "Dihydroxy acid (statin pharmacophore)", "Amide"],
    moa: "مثبط HMG-CoA Reductase تنافسي · يقلل تصنيع الكوليسترول في الكبد · يرفع LDL receptors",
    receptor: "HMG-CoA Reductase active site · H-bond مع Glu559",
  },
];

export function Molecule3D({ mol, auto = true }: { mol: Molecule; auto?: boolean }) {
  const [rotY, setRotY] = useState(12);
  const [rotX, setRotX] = useState(-8);
  const [drag, setDrag] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auto || drag) return;
    const id = setInterval(() => setRotY((r) => (r + 1) % 360), 60);
    return () => clearInterval(id);
  }, [auto, drag]);

  function onPointerMove(e: React.PointerEvent) {
    if (!drag) return;
    setRotY((r) => r + e.movementX * 0.6);
    setRotX((r) => Math.max(-60, Math.min(60, r + e.movementY * 0.6)));
  }

  const scale = 34;
  const cx = 160, cy = 140;

  function proj(atom: Atom) {
    const radY = (rotY * Math.PI) / 180;
    const radX = (rotX * Math.PI) / 180;
    let x = atom.x * Math.cos(radY) - atom.z * Math.sin(radY);
    let z = atom.x * Math.sin(radY) + atom.z * Math.cos(radY);
    let y = atom.y;
    const y2 = y * Math.cos(radX) - z * Math.sin(radX);
    const z2 = y * Math.sin(radX) + z * Math.cos(radX);
    return { x: cx + x * scale, y: cy - y2 * scale, z: z2, scale: 1 + z2 * 0.08 };
  }

  const projected = mol.atoms.map(proj);
  const order = projected.map((p, i) => ({ i, z: p.z })).sort((a, b) => a.z - b.z).map((o) => o.i);

  return (
    <div
      ref={ref}
      onPointerDown={() => setDrag(true)}
      onPointerUp={() => setDrag(false)}
      onPointerLeave={() => setDrag(false)}
      onPointerMove={onPointerMove}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900/60 to-black/40 backdrop-blur cursor-grab active:cursor-grabbing select-none"
      style={{ height: 320 }}
    >
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.18), transparent 60%), radial-gradient(ellipse at 100% 100%, rgba(6,182,214,0.12), transparent 50%)" }} />
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 320 280">
        {mol.bonds.map((b, idx) => {
          const p1 = projected[b.a];
          const p2 = projected[b.b];
          const midZ = (p1.z + p2.z) / 2;
          const opacity = 0.55 + midZ * 0.08;
          return (
            <g key={idx} opacity={Math.min(1, Math.max(0.3, opacity))}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="rgba(255,255,255,0.35)" strokeWidth={3} strokeLinecap="round" />
              {b.order === 2 && <line x1={p1.x} y1={p1.y - 2} x2={p2.x} y2={p2.y - 2} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />}
            </g>
          );
        })}
      </svg>
      {order.map((idx) => {
        const atom = mol.atoms[idx];
        const p = projected[idx];
        const isHetero = atom.el !== "C";
        return (
          <div
            key={idx}
            className="absolute flex items-center justify-center font-black text-[10px] shadow-lg border border-white/20"
            style={{
              left: p.x - (atom.r ?? 16),
              top: p.y - (atom.r ?? 16),
              width: (atom.r ?? 16) * 2,
              height: (atom.r ?? 16) * 2,
              background: `radial-gradient(circle at 30% 30%, white, ${atom.color})`,
              borderRadius: "50%",
              transform: `scale(${p.scale})`,
              zIndex: Math.round(100 + p.z * 10),
              boxShadow: isHetero ? `0 4px 16px ${atom.color}55` : "0 4px 12px rgba(0,0,0,0.5)",
            }}
          >
            <span style={{ textShadow: "0 1px 2px rgba(0,0,0,0.6)" }}>{atom.label ?? atom.el}</span>
          </div>
        );
      })}
      <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center gap-2">
        <span className="text-[11px] bg-black/50 border border-white/10 px-2.5 py-1 rounded-full backdrop-blur text-white/70">🖱️ اسحب لتدوير · Auto {auto ? "ON" : "OFF"}</span>
        <span className="text-[11px] bg-violet-600 text-white px-2.5 py-1 rounded-full font-bold">{mol.formula}</span>
      </div>
    </div>
  );
}
