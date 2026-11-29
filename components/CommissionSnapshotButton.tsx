"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CommissionSnapshotButton({ month, hasSnapshot }: { month: string; hasSnapshot: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <span className="flex items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage(null);
          try {
            const res = await fetch("/api/admin/commission/settlement?month=" + encodeURIComponent(month), { method: "POST" });
            const json = await res.json().catch(() => null);
            if (json?.ok) {
              setMessage("已生成月结快照");
              router.refresh();
            } else {
              setMessage(json?.error?.message || "生成失败");
            }
          } catch {
            setMessage("网络异常");
          } finally {
            setBusy(false);
          }
        }}
        className="rounded-lg border border-[#2F7D4F]/35 bg-[#F3F8F4] px-3 py-1.5 text-xs text-[#2F7D4F] transition hover:border-[#2F7D4F] hover:bg-[#2F7D4F] hover:text-white disabled:opacity-60"
      >
        {busy ? "生成中…" : hasSnapshot ? "刷新月结快照" : "生成月结快照"}
      </button>
      {message ? <span className="text-[11px] text-[#8C6A48]">{message}</span> : null}
    </span>
  );
}
