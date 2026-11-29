export type ReviewSeed = {
  id: string;
  farmId: string;
  user: string;
  rating: number;
  text: string;
  date: string;
  channel: "online" | "offline";
};

export const REVIEWS: ReviewSeed[] = [
  { id: "r1", farmId: "farm1", user: "会员 小禾", rating: 5, text: "菠菜和西红柿都很新鲜，周五一早送到，包装干净。", date: "2026-11-22", channel: "online" },
  { id: "r2", farmId: "farm1", user: "会员 阿青", rating: 4.5, text: "根茎类个头均匀，土豆炖菜很面；希望叶菜品种再多一点。", date: "2026-11-15", channel: "online" },
  { id: "r3", farmId: "farm1", user: "联盟走访 · 大理站", rating: 5, text: "现场查看露天种植与轮作记录，未发现化学合成农药包装物。", date: "2026-10-30", channel: "offline" },
  { id: "r4", farmId: "farm2", user: "会员 陆离", rating: 5, text: "香菇很香，小院会提前告知采摘时间，体验很好。", date: "2026-11-20", channel: "online" },
  { id: "r5", farmId: "farm3", user: "会员 一南", rating: 4.5, text: "番茄份额每周都能换品种，客服回复快。", date: "2026-11-18", channel: "online" },
  { id: "r6", farmId: "farm3", user: "自提点扫码 · 古城点", rating: 4.5, text: "自提点取菜方便，叶菜略有压伤，反馈后补了一份。", date: "2026-11-08", channel: "offline" },
  { id: "r7", farmId: "farm4", user: "会员 山客", rating: 4.5, text: "合作社的土豆和菌菇性价比高，冬储菜预定流程清楚。", date: "2026-11-25", channel: "online" },
  { id: "r8", farmId: "farm5", user: "会员 果果", rating: 4.5, text: "苹果脆甜，农家自产没有认证但能查到农场信息，买得明白。", date: "2026-11-21", channel: "online" },
];
