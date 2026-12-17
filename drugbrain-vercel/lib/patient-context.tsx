"use client";
import { createContext, useContext, useState, useMemo, ReactNode } from "react";
import { ageCategory, type Patient } from "./groq";

const CONDITIONS = ["فشل كلوي","فشل كبدي","حمل","رضاعة","سكر","ضغط","حساسية من البنسلين"] as const;

interface PatientContextType {
  gender: string; setGender: (v:string)=>void;
  age: number; setAge: (v:number)=>void;
  weight: number; setWeight: (v:number)=>void;
  conditions: string[]; toggleCondition: (c:string)=>void;
  patient: Patient;
  patientBadge: string;
  CONDITIONS: readonly string[];
}

const Ctx = createContext<PatientContextType | null>(null);

export function PatientProvider({ children }: { children: ReactNode }) {
  const [gender, setGender] = useState("ذكر");
  const [age, setAge] = useState(30);
  const [weight, setWeight] = useState(70);
  const [conditions, setConditions] = useState<string[]>([]);

  function toggleCondition(c:string){ setConditions(p=> p.includes(c) ? p.filter(x=>x!==c) : [...p,c]); }

  const patient: Patient = useMemo(()=>({ gender, age, weight, conditions }),[gender,age,weight,conditions]);
  const patientBadge = useMemo(()=> `${gender} · ${age} سنة · ${weight} كجم${conditions.length ? " · "+conditions.join("، ") : ""}`, [gender,age,weight,conditions]);

  return <Ctx.Provider value={{ gender,setGender,age,setAge,weight,setWeight,conditions,toggleCondition,patient,patientBadge,CONDITIONS }}>{children}</Ctx.Provider>
}

export function usePatient(){
  const v = useContext(Ctx);
  if(!v) throw new Error("usePatient outside provider");
  return v;
}

export function PatientCard({ compact=false }: { compact?: boolean }){
  const { gender,setGender, age,setAge, weight,setWeight, conditions, toggleCondition, CONDITIONS } = usePatient();
  const [open, setOpen] = useState(!compact);
  if(compact && !open){
    return (
      <button onClick={()=>setOpen(true)} className="glass-card p-3 flex items-center justify-between w-full text-right">
        <span className="text-sm font-bold">👤 بيانات المريض</span><span className="text-xs text-white/50">فتح</span>
      </button>
    )
  }
  return (
    <aside className="glass-card-strong p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-black text-[15px]">👤 بيانات المريض</h2>
        {compact && <button onClick={()=>setOpen(false)} className="text-white/50 text-xs">▲</button>}
      </div>
      <div className="mt-4">
        <label className="text-xs text-white/60">الجنس</label>
        <div className="flex gap-2 mt-1 mb-3">
          {(["ذكر","أنثى"] as const).map(g=>(
            <button key={g} onClick={()=>setGender(g)} className={`flex-1 py-2.5 rounded-xl text-sm font-bold border transition ${gender===g ? "bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white border-transparent shadow-lg" : "bg-white/[0.06] border-white/10 hover:bg-white/10"}`}>
              {g==="ذكر" ? "👨" : "👩"} {g}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-white/60">العمر</label><input type="number" value={age} min={0} max={120} onChange={e=>setAge(Math.max(0,Number(e.target.value)||0))} className="input-field mt-1 text-center font-bold" /></div>
          <div><label className="text-xs text-white/60">الوزن (كجم)</label><input type="number" value={weight} min={1} max={300} onChange={e=>setWeight(Math.max(1,Number(e.target.value)||1))} className="input-field mt-1 text-center font-bold" /></div>
        </div>
        <div className="mt-3 bg-violet-500/10 border border-violet-500/20 rounded-xl px-3 py-2.5 text-xs flex justify-between">
          <span className="text-white/60">الفئة العمرية</span><b className="text-violet-200">{ageCategory(age)}</b>
        </div>
        <div className="mt-3">
          <div className="text-xs text-white/60 mb-2">حالات خاصة</div>
          <div className="flex flex-wrap gap-1.5">
            {CONDITIONS.map(c=>(
              <button key={c} onClick={()=>toggleCondition(c)} className={`chip ${conditions.includes(c) ? "chip-active" : ""}`}>{c}</button>
            ))}
          </div>
        </div>
        <div className="mt-4 text-[11px] leading-relaxed text-white/35 bg-white/[0.03] border border-white/5 rounded-xl p-3">⚠️ للاستخدام التعليمي فقط — مش بديل عن استشارة صيدلي/طبيب.</div>
      </div>
    </aside>
  )
}
