"use client";

import { useEffect } from "react";

export default function Toast({ message, onDone }: { message: string | null; onDone?: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onDone?.(), 2400);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <div className="eco-fade-in fixed left-1/2 top-24 z-[60] -translate-x-1/2 rounded-md bg-[#23272E]/90 px-4 py-2 text-sm text-white shadow-lg">
      {message}
    </div>
  );
}
