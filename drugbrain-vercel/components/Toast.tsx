"use client";
import { useEffect, useState } from "react";

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  function show(m: string) {
    setMsg(m);
    setTimeout(() => setMsg(null), 3500);
  }
  const el = msg ? (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 glass-card-strong px-5 py-3 text-sm toast-enter flex items-center gap-2 shadow-2xl">
      <span>💡</span> {msg}
    </div>
  ) : null;
  return { show, el };
}
