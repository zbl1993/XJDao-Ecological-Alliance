"use client";

import type { CSSProperties } from "react";
import { productPhoto } from "@/lib/product-image";

export function hueOf(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + (ch.codePointAt(0) ?? 0)) % 360;
  return h;
}

export function artStyle(id: string, hue?: number): CSSProperties {
  const h = hue ?? hueOf(id);
  return {
    background:
      "radial-gradient(120% 120% at 18% 12%, hsla(" + h + ", 60%, 98%, 0.9) 0%, hsla(" + h + ", 38%, 92%, 0.95) 42%, hsl(" + ((h + 28) % 360) + ", 32%, 86%) 100%)",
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
  砂糖橘: "🍊", 脐橙: "🍊", 柚子: "🍊", 核桃: "🌰", 板栗: "🌰", 大米: "🍚", 糙米: "🌾",
  香米: "🍚", 菜籽油: "🫒", 花生油: "🫒", 山茶油: "🫒", 笋干: "🎋", 梅干菜: "🥬", 干豆角: "🫛",
  干香菇: "🍄", 干木耳: "🍄", 银耳干: "🍄", 土鸡蛋: "🥚", 鸭蛋: "🥚", 鹌鹑蛋: "🥚", 土鸡: "🍗",
  黑猪五花: "🥩", 腊肉: "🥓", 鲫鱼: "🐟", 草鱼: "🐟", 鲈鱼: "🐟", 河虾: "🦐", 大闸蟹: "🦀",
  红枣: "🫘", 葡萄干: "🍇", 无花果干: "🍇", 红薯干: "🍠", 米花糖: "🍬", 山楂条: "🍬",
  蜂蜜: "🍯", 花草茶: "🌼", 酸梅汤: "🥤", 花椒: "🌶️", 辣椒面: "🌶️", 豆瓣酱: "🫙", 米醋: "🫙",
  酱油: "🫙", 豆豉: "🫘", 生普洱: "🍵", 熟普洱: "🍵", 滇绿: "🍵", 毛峰: "🍵", 碧螺春: "🍵",
  黄芪: "🌿", 枸杞: "🫘", 三七花: "🌼", 黑芝麻丸: "🫘", 五谷粉: "🥣", 鸡胸肉干: "🍗",
  鸭肉粒: "🍗", 磨牙棒: "🦴", 冻干鸡肉: "🍗", 茶籽洗发水: "🧴", 手工皂: "🧼", 皂角洗衣液: "🧴",
  竹纤维抹布: "🧽", 纯棉T恤: "👕", 苎麻衬衫: "👔", 棉袜: "🧦", 羊毛袜: "🧦", 亚麻床单: "🛏️",
  棉被: "🛏️", 粗布餐垫: "🍽️", 抱枕套: "🛋️", 小铲: "🪏", 修枝剪: "✂️", 番茄种子: "🌱",
  生菜种子: "🌱", 羊粪肥: "🌱", 堆肥: "🌱",
};

export default function ProductArt({
  id,
  name,
  cat3,
  size,
  fullWidth = false,
  hue,
  fill = false,
  radius,
}: {
  id: string;
  name: string;
  cat3?: string;
  size?: number;
  fullWidth?: boolean;
  hue?: number;
  /** 填满父容器（配合 aspect-square 使用 1:1 主图） */
  fill?: boolean;
  /** 主图圆角（px），不传时沿用旧默认值 */
  radius?: number;
}) {
  const h = hue ?? hueOf(id);
  const style: CSSProperties = {
    ...artStyle(id, h),
    ...(fill
      ? { width: "100%", height: "100%" }
      : fullWidth
        ? { width: "100%", height: size ?? 150 }
        : { width: size ?? 96, height: size ?? 96 }),
    borderRadius: radius ?? (fill ? 0 : fullWidth ? 10 : 8),
  };
  const emoji = (cat3 ? EMOJI[cat3] : undefined) ?? EMOJI[name];
  const photo = productPhoto(cat3);
  if (photo) {
    return (
      <div style={style} className="relative select-none overflow-hidden">
        <img
          src={photo}
          alt={name}
          loading="lazy"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          className="h-full w-full"
          onError={(e) => {
            const img = e.currentTarget;
            img.style.display = "none";
            const parent = img.parentElement;
            if (parent && !parent.querySelector("[data-photo-fallback]")) {
              const span = document.createElement("span");
              span.setAttribute("data-photo-fallback", "1");
              span.style.fontSize = String((size ?? 96) * 0.44);
              span.textContent = (cat3 ? EMOJI[cat3] : undefined) ?? EMOJI[name] ?? name.slice(0, 1);
              span.style.position = "absolute";
              span.style.inset = "0";
              span.style.display = "flex";
              span.style.alignItems = "center";
              span.style.justifyContent = "center";
              parent.appendChild(span);
            }
          }}
        />
      </div>
    );
  }
  return (
    <div style={style} className="relative flex select-none items-center justify-center overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{ backgroundImage: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 45%)" }}
      />
      {emoji ? (
        <span style={{ fontSize: (size ?? 150) * 0.44 }} className="drop-shadow-[0_3px_6px_rgba(80,60,30,0.18)]">
          {emoji}
        </span>
      ) : (
        <span style={{ fontSize: (size ?? 96) * 0.32, color: "hsl(" + h + " 36% 30%)" }} className="font-semibold">
          {name.slice(0, 1)}
        </span>
      )}
    </div>
  );
}