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

/** 常见蔬果用 emoji 近似草图中的手绘小图，离线可用；其余回退到名称首字 */
const EMOJI: Record<string, string> = {
  大白菜: "🥬", 小白菜: "🥬", 娃娃菜: "🥬", 菜心: "🥬", 油菜: "🥬", 芥菜: "🥬", 生菜: "🥬",
  茼蒿菜: "🌿", 苋菜: "🥬", 茴香: "🌿", 苦菊: "🥬", 空心菜: "🌿", 木耳菜: "🌿", 菠菜: "🥬",
  上海青: "🥬", 油麦菜: "🥬", 西兰花: "🥦", 花椰菜: "🥦", 卷心菜: "🥬", 羽衣甘蓝: "🥬", 紫甘蓝: "🥬",
  萝卜: "🥕", 胡萝卜: "🥕", 芹菜: "🌿", 番薯: "🍠", 甜菜根: "🥕", 丕蓝: "🥬", 莴笋: "🥬",
  土豆: "🥔", 芋头: "🥔", 山药: "🥔", 西红柿: "🍅", 茄子: "🍆", 青尖椒: "🌶️", 甜椒: "🫑",
  秋葵: "🌿", 玉米: "🌽", 红尖椒: "🌶️", 朝天椒: "🌶️", 丝椒: "🌶️", 黄瓜: "🥒", 西葫芦: "🥒",
  南瓜: "🎃", 冬瓜: "🥒", 苦瓜: "🥒", 佛手瓜: "🥒", 丝瓜: "🥒", 豇豆: "🫛", 四季豆: "🫛",
  扁豆: "🫛", 毛豆: "🫛", 豌豆: "🫛", 平菇: "🍄", 杏鲍菇: "🍄", 香菇: "🍄", 金针菇: "🍄",
  木耳: "🍄", 银耳: "🍄", 黄豆芽: "🌱", 绿豆芽: "🌱", 茭白: "🌾", 莲藕: "🪷", 水芹菜: "🌿",
  香椿: "🌿", 芦笋: "🌱", 竹笋: "🎋", 马齿苋: "🌿", 婆婆丁: "🌿", 曲菜: "🌿", 香菜: "🌿",
  洋葱: "🧅", 小葱: "🌿", 大葱: "🌿", 细香葱: "🌿", 大蒜: "🧄", 姜: "🫚", 蒜苔: "🌿",
  韭菜: "🌿", 韭黄: "🌿", 苹果: "🍎", 梨: "🍐", 石榴: "🍎", 草莓: "🍓", 蓝莓: "🫐",
  砂糖橘: "🍊", 脐橙: "🍊", 柚子: "🍊", 核桃: "🌰", 板栗: "🌰",
};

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
  const emoji = EMOJI[name];
  return (
    <div style={style} className="flex select-none items-center justify-center overflow-hidden">
      {emoji ? (
        <span style={{ fontSize: (size ?? 96) * 0.46 }}>{emoji}</span>
      ) : (
        <span style={{ fontSize: (size ?? 96) * 0.32, color: "hsl(" + h + " 36% 28%)" }} className="font-semibold">
          {name.slice(0, 1)}
        </span>
      )}
    </div>
  );
}
