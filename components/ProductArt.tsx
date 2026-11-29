import type { CSSProperties } from "react";

export function hueOf(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + (ch.codePointAt(0) ?? 0)) % 360;
  return h;
}

export function artStyle(id: string, hue?: number): CSSProperties {
  const h = hue ?? hueOf(id);
  return {
    background: "linear-gradient(135deg, hsl(" + h + " 46% 90%) 0%, hsl(" + ((h + 42) % 360) + " 42% 74%) 100%)",
  };
}

export default function ProductArt({
  id,
  name,
  size,
  fullWidth = false,
  hue,
}: {
  id: string;
  name: string;
  size?: number;
  fullWidth?: boolean;
  hue?: number;
}) {
  const h = hue ?? hueOf(id);
  const style: CSSProperties = {
    ...artStyle(id, h),
    ...(fullWidth ? { width: "100%", height: size ?? 128 } : { width: size ?? 96, height: size ?? 96 }),
    borderRadius: 8,
  };
  return (
    <div style={style} className="flex select-none items-center justify-center overflow-hidden">
      <span style={{ fontSize: (size ?? 96) * 0.32, color: "hsl(" + h + " 36% 28%)" }} className="font-semibold">
        {name.slice(0, 1)}
      </span>
    </div>
  );
}
