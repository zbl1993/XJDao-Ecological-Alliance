"use client";

import { useEffect, useState } from "react";

export default function ShareFarmCard({
  farmName,
  city,
  slogan,
  hue,
  cert,
  tone = "dark",
}: {
  farmName: string;
  city: string;
  slogan: string;
  hue: number;
  cert: string;
  /** dark = 深色横幅上使用；light = 白色页头/浅色区域使用 */
  tone?: "dark" | "light";
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("链接已复制，可直接发给好友");
    } catch {
      setMessage("复制失败，请手动复制地址栏链接");
    }
  }

  function download() {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, 900, 600);
    grad.addColorStop(0, "hsl(" + hue + ", 36%, 28%)");
    grad.addColorStop(1, "hsl(" + ((hue + 35) % 360) + ", 32%, 46%)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 600);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.arc(760, 110, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 26px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.fillText("生态联盟 · 联盟店铺分享", 60, 80);
    ctx.font = "700 52px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.fillText(farmName, 60, 190);
    ctx.font = "400 22px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.fillText(city + " · " + cert, 60, 232);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 96px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.fillText("天下为公", 60, 390);
    ctx.font = "400 26px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText(slogan, 60, 448);
    ctx.font = "400 18px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fillText("守护边界，共同成长 · 演示环境 · 数据均为模拟", 60, 546);
    const link = document.createElement("a");
    link.download = "share-" + farmName + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    setMessage("分享主图已生成并下载");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setMessage(null);
        }}
        className={
          tone === "light"
            ? "eco-btn eco-btn-ghost whitespace-nowrap"
            : "eco-btn border border-white/70 bg-white/15 text-white backdrop-blur hover:bg-white/25"
        }
        title="生成联盟分享主图：生态联盟 Logo/名称 + 农场名 + 天下为公 + 农场 banner 缩略图"
      >
        分享Ta的农场
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-6" onClick={() => setOpen(false)}>
          <div className="w-full max-w-[760px] rounded-xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold text-[#23272E]">分享主图（联盟统一宣传，非商户 slogan）</div>
              <button type="button" onClick={() => setOpen(false)} className="text-xs text-[#767C85] hover:text-[#23272E]">关闭 ✕</button>
            </div>
            <div
              className="relative overflow-hidden rounded-lg p-7 text-white"
              style={{ background: "linear-gradient(120deg, hsl(" + hue + " 36% 28%), hsl(" + ((hue + 35) % 360) + " 32% 46%))" }}
            >
              <div className="text-xs tracking-widest text-white/80">生态联盟 · 联盟店铺分享</div>
              <div className="mt-2 text-[28px] font-semibold leading-none">{farmName}</div>
              <div className="mt-1 text-xs text-white/85">{city} · {cert}</div>
              <div className="mt-7 text-[44px] font-semibold tracking-[0.2em]">天下为公</div>
              <div className="mt-2 text-sm text-white/90">{slogan}</div>
              <div className="mt-6 text-[11px] text-white/60">守护边界，共同成长 · 演示环境 · 数据均为模拟</div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={copyLink} className="eco-btn eco-btn-ghost text-sm">复制农场链接</button>
              <button type="button" onClick={download} className="eco-btn eco-btn-primary text-sm">下载分享主图</button>
              {message ? <span className="text-xs text-[#2F7D4F]">{message}</span> : null}
            </div>
            <p className="mt-2 text-[11px] leading-5 text-[#767C85]">
              分享主图固定包含：联盟 Logo/名称、农场名、天下为公、农场 banner 缩略；商户 slogan 不作为主宣传语（规划 §10.4）。
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
