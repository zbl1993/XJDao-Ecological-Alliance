"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MarkAllReadButton({ unread }: { unread: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (unread <= 0) return null;
  return (
    <button
      type="button"
      disabled={busy || done}
      onClick={async () => {
        setBusy(true);
        try {
          await fetch("/api/notifications", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action: "read_all" }),
          });
          setDone(true);
          router.refresh();
        } finally {
          setBusy(false);
        }
      }}
      className="rounded-lg border border-[#2F7D4F]/35 bg-[#F3F8F4] px-3 py-1.5 text-xs text-[#2F7D4F] transition hover:border-[#2F7D4F] hover:bg-[#2F7D4F] hover:text-white disabled:opacity-60"
    >
      {busy ? "标记中…" : done ? "已全部标记已读" : "全部标记已读（" + unread + "）"}
    </button>
  );
}
