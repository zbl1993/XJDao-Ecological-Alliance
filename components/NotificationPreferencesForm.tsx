"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Channel = "inbox" | "sms" | "push";
type PrefType = "all" | "payment" | "logistics" | "aftersales" | "system";

const CHANNEL_LABEL: Record<Channel, string> = { inbox: "站内信", sms: "短信", push: "推送" };
const TYPE_LABEL: Record<PrefType, string> = { all: "全部", payment: "支付", logistics: "物流", aftersales: "售后", system: "系统" };
const CHANNELS: Channel[] = ["inbox", "sms", "push"];
const TYPES: PrefType[] = ["all", "payment", "logistics", "aftersales", "system"];

export default function NotificationPreferencesForm({ initial }: { initial: { channel: Channel; type: PrefType; enabled: boolean }[] }) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function enabledOf(channel: Channel, type: PrefType): boolean {
    return state.find((p) => p.channel === channel && p.type === type)?.enabled ?? true;
  }

  async function toggle(channel: Channel, type: PrefType, next: boolean) {
    setBusy(channel + ":" + type);
    setMessage(null);
    try {
      const res = await fetch("/api/notifications/preferences", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ channel, type, enabled: next }),
      });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        setState((prev) => [...prev.filter((p) => !(p.channel === channel && p.type === type)), { channel, type, enabled: next }]);
        setMessage(CHANNEL_LABEL[channel] + " · " + TYPE_LABEL[type] + " 已" + (next ? "开启" : "关闭"));
        router.refresh();
      } else {
        setMessage(json?.error?.message || "保存失败");
      }
    } catch {
      setMessage("网络异常");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="border-l-[3px] border-[#2F7D4F] pl-2 text-sm font-semibold text-[#23272E]">通知偏好</h2>
        <span className="text-[11px] text-[#7a746a]">未单独设置的组合默认开启；关闭后对应事件不再写入该渠道</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-xs">
          <thead>
            <tr className="text-left text-[#7a746a]">
              <th className="py-1.5 pr-3 font-normal">渠道 \ 类型</th>
              {TYPES.map((type) => (
                <th key={type} className="px-2 py-1.5 text-center font-normal">{TYPE_LABEL[type]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CHANNELS.map((channel) => (
              <tr key={channel} className="border-t border-[#f5f0e6]">
                <td className="py-2 pr-3 font-medium text-[#23272E]">{CHANNEL_LABEL[channel]}</td>
                {TYPES.map((type) => {
                  const enabled = enabledOf(channel, type);
                  return (
                    <td key={type} className="px-2 py-2 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        disabled={busy === channel + ":" + type}
                        onClick={() => toggle(channel, type, !enabled)}
                        className={
                          "inline-flex h-5 w-9 items-center rounded-full transition disabled:opacity-60 " +
                          (enabled ? "bg-[#2F7D4F]" : "bg-[#d8d2c6]")
                        }
                        title={(enabled ? "关闭" : "开启") + CHANNEL_LABEL[channel] + " · " + TYPE_LABEL[type]}
                      >
                        <span className={"h-3.5 w-3.5 rounded-full bg-white shadow transition " + (enabled ? "translate-x-[18px]" : "translate-x-0.5")} />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {message ? <div className="mt-1 text-[11px] text-[#8C6A48]">{message}</div> : null}
    </div>
  );
}
