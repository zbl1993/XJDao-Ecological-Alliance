import type { Farm, Product, SeedActivity, Share } from "@/lib/types";

export const FARMS: Farm[] = [
  { id: "farm1", name: "梨阳生态农园", province: "云南", city: "大理", district: "大理市", distanceKm: 4.8, rating: 4.9, hue: 128, csa: true, market: "eco", cert: "联盟参与式认证", slogan: "苍山下的四季菜园", description: "梨阳生态农园位于苍山脚下，采用露天种植与轮作方式，每周二、周五向联盟会员配送当季蔬菜。", notices: ["本周露天菠菜已上市，口感清甜","冬季配送时间调整为每周二、周五上午","支持自提：大理市古城区取菜点"] },
  { id: "farm2", name: "苍山脚下小院", province: "云南", city: "大理", district: "大理市", distanceKm: 6.2, rating: 4.8, hue: 96, csa: true, market: "eco", cert: "联盟参与式认证", slogan: "小院里的慢生长", description: "苍山脚下小院以家庭小农方式经营，主打叶菜与菌菇，全程不使用化学合成农药。", notices: ["菌菇上新：鲜香菇、杏鲍菇","小院开放参观需提前一天预约"] },
  { id: "farm3", name: "洱海西岸菜园", province: "云南", city: "大理", district: "大理市", distanceKm: 9.5, rating: 4.7, hue: 168, csa: true, market: "eco", cert: "联盟参与式认证", slogan: "洱海边的时令菜", description: "洱海西岸菜园坚持应季种植，提供季度蔬菜份额与单品类份额。", notices: ["洱海西岸采摘活动报名中","本月新增单品类番茄份额"] },
  { id: "farm4", name: "无量山合作社", province: "云南", city: "红河", district: "蒙自市", distanceKm: 42, rating: 4.6, hue: 42, csa: true, market: "eco", cert: "联盟参与式认证", slogan: "山货出山，合作共赢", description: "无量山合作社由 23 户农户组成，主推高山土豆、菌菇与冬储菜。", notices: ["冬储菜预订开始，合作社统一配送","高山土豆当季，量大可拼团"] },
  { id: "farm5", name: "彝乡果园", province: "云南", city: "楚雄", district: "楚雄市", distanceKm: 88, rating: 4.6, hue: 24, csa: false, market: "eco", cert: "联盟参与式认证", slogan: "彝族山乡的果园", description: "彝乡果园以水果种植为主，暂不开放 CSA 份额，主推时令水果礼盒。", notices: ["果园开放日：12 月第一个周末","冬季修剪体验活动筹备中"] },
];

export const PRODUCTS: Product[] = [
  { id: "p001", title: "露天菠菜", cat3: "菠菜", priceCents: 1280, unit: "500g", rating: 4.8, sales: 320, farmId: "farm1" },
  { id: "p002", title: "上海青", cat3: "上海青", priceCents: 980, unit: "500g", rating: 4.7, sales: 210, farmId: "farm2" },
  { id: "p003", title: "油麦菜", cat3: "油麦菜", priceCents: 880, unit: "500g", rating: 4.6, sales: 180, farmId: "farm1" },
  { id: "p004", title: "茼蒿菜", cat3: "茼蒿菜", priceCents: 1080, unit: "500g", rating: 4.7, sales: 96, farmId: "farm3" },
  { id: "p005", title: "娃娃菜", cat3: "娃娃菜", priceCents: 980, unit: "份", rating: 4.6, sales: 150, farmId: "farm3" },
  { id: "p006", title: "大白菜", cat3: "大白菜", priceCents: 880, unit: "份", rating: 4.5, sales: 280, farmId: "farm4" },
  { id: "p007", title: "露天西红柿", cat3: "西红柿", priceCents: 1280, unit: "500g", rating: 4.9, sales: 460, farmId: "farm1" },
  { id: "p008", title: "大理西红柿", cat3: "西红柿", priceCents: 1380, unit: "500g", rating: 4.8, sales: 320, farmId: "farm2" },
  { id: "p009", title: "水果玉米", cat3: "玉米", priceCents: 1680, unit: "份", rating: 4.8, sales: 240, farmId: "farm3" },
  { id: "p010", title: "紫长茄", cat3: "茄子", priceCents: 1080, unit: "500g", rating: 4.6, sales: 130, farmId: "farm2" },
  { id: "p011", title: "小番茄", cat3: "西红柿", priceCents: 1880, unit: "500g", rating: 4.9, sales: 270, farmId: "farm2" },
  { id: "p012", title: "秋葵", cat3: "秋葵", priceCents: 1280, unit: "500g", rating: 4.6, sales: 90, farmId: "farm3" },
  { id: "p013", title: "老品种黄瓜", cat3: "黄瓜", priceCents: 980, unit: "500g", rating: 4.8, sales: 330, farmId: "farm1" },
  { id: "p014", title: "贝贝南瓜", cat3: "南瓜", priceCents: 2280, unit: "份", rating: 4.7, sales: 160, farmId: "farm4" },
  { id: "p015", title: "丝瓜", cat3: "丝瓜", priceCents: 880, unit: "500g", rating: 4.6, sales: 120, farmId: "farm3" },
  { id: "p016", title: "佛手瓜", cat3: "佛手瓜", priceCents: 880, unit: "500g", rating: 4.5, sales: 80, farmId: "farm3" },
  { id: "p017", title: "鲜香菇", cat3: "香菇", priceCents: 1580, unit: "500g", rating: 4.8, sales: 260, farmId: "farm4" },
  { id: "p018", title: "杏鲍菇", cat3: "杏鲍菇", priceCents: 980, unit: "500g", rating: 4.6, sales: 140, farmId: "farm2" },
  { id: "p019", title: "金针菇", cat3: "金针菇", priceCents: 880, unit: "500g", rating: 4.5, sales: 190, farmId: "farm4" },
  { id: "p020", title: "平菇", cat3: "平菇", priceCents: 1080, unit: "500g", rating: 4.6, sales: 170, farmId: "farm4" },
  { id: "p021", title: "小黄姜", cat3: "姜", priceCents: 1280, unit: "500g", rating: 4.8, sales: 210, farmId: "farm3" },
  { id: "p022", title: "紫皮独头蒜", cat3: "大蒜", priceCents: 1680, unit: "500g", rating: 4.7, sales: 120, farmId: "farm1" },
  { id: "p023", title: "香菜", cat3: "香菜", priceCents: 880, unit: "500g", rating: 4.6, sales: 160, farmId: "farm2" },
  { id: "p024", title: "嫩姜", cat3: "姜", priceCents: 980, unit: "500g", rating: 4.6, sales: 100, farmId: "farm1" },
  { id: "p025", title: "大蒜", cat3: "大蒜", priceCents: 1480, unit: "500g", rating: 4.7, sales: 240, farmId: "farm4" },
  { id: "p026", title: "高山土豆", cat3: "土豆", priceCents: 980, unit: "500g", rating: 4.8, sales: 380, farmId: "farm4" },
  { id: "p027", title: "水果萝卜", cat3: "萝卜", priceCents: 880, unit: "500g", rating: 4.6, sales: 150, farmId: "farm3" },
  { id: "p028", title: "芋头", cat3: "芋头", priceCents: 1280, unit: "500g", rating: 4.7, sales: 130, farmId: "farm4" },
  { id: "p029", title: "山药", cat3: "山药", priceCents: 2680, unit: "500g", rating: 4.7, sales: 110, farmId: "farm2" },
  { id: "p030", title: "胡萝卜", cat3: "胡萝卜", priceCents: 880, unit: "500g", rating: 4.6, sales: 200, farmId: "farm2" },
];

export const SHARES: Share[] = [
  { id: "s1", farmId: "farm1", name: "季度蔬菜综合份额", priceCents: 39800, periodLabel: "12 期 · 每周配送 1 次", includes: ["每周 5 斤当季蔬菜", "品种不少于 6 种", "可调整配送时间", "含冬季根茎类"] },
  { id: "s2", farmId: "farm2", name: "月度叶菜份额", priceCents: 12800, periodLabel: "4 期 · 每周配送 1 次", includes: ["每周 3 斤叶菜", "品种不少于 4 种", "支持自提", "可随时暂停一期"] },
  { id: "s3", farmId: "farm3", name: "单品类番茄份额", priceCents: 8800, periodLabel: "6 期 · 每周配送 1 次", includes: ["每周 2 斤露天西红柿", "当季现摘", "可换小番茄一次", "含配送"] },
];

export const SEED_ACTIVITIES: SeedActivity[] = [
  { id: "a1", scope: "alliance", farmId: null, title: "冬储菜预订开始", summary: "联盟联合云南 5 家试点农场开启冬储菜预订，大白菜、土豆、萝卜等耐储品种按周配送，11 月 30 日前预订可优先排产。", startsAt: "2026-11-28T10:00:00+08:00" },
  { id: "a2", scope: "alliance", farmId: null, title: "大理生态农场开放日", summary: "12 月 6 日，梨阳生态农园、苍山脚下小院、洱海西岸菜园联合开放，可参观菜地、参与采收并现场品尝当季菜品。", startsAt: "2026-11-27T09:00:00+08:00" },
  { id: "a3", scope: "alliance", farmId: null, title: "联盟冬季菜品测评招募", summary: "招募 20 位会员参与冬季菜品测评，测评结果将用于农场次年种植计划与联盟扶持名额分配。", startsAt: "2026-11-26T14:30:00+08:00" },
  { id: "a4", scope: "farm", farmId: "farm1", title: "本周新到：露天菠菜", summary: "梨阳生态农园本周露天菠菜已到货，叶片厚实、口感清甜，联盟会员可享优先配送。", startsAt: "2026-11-29T08:00:00+08:00" },
  { id: "a5", scope: "farm", farmId: "farm2", title: "苍山小院菌菇上新", summary: "苍山脚下小院本周新增鲜香菇与杏鲍菇，菌棒来自合作社统一培育，数量有限。", startsAt: "2026-11-28T16:00:00+08:00" },
  { id: "a6", scope: "farm", farmId: "farm3", title: "洱海西岸冬日采摘", summary: "洱海西岸菜园本周开放冬日采摘时段，包含小番茄与秋葵，需提前在联盟预约。", startsAt: "2026-11-26T11:00:00+08:00" },
];

export const PROVINCES: string[] = ["北京", "天津", "河北", "山西", "内蒙古", "辽宁", "吉林", "黑龙江", "上海", "江苏", "浙江", "安徽", "福建", "江西", "山东", "河南", "湖北", "湖南", "广东", "广西", "海南", "重庆", "四川", "贵州", "云南", "西藏", "陕西", "甘肃", "青海", "宁夏", "新疆", "香港", "澳门", "台湾"];

export const PROVINCE_CITIES: Record<string, { name: string; counties: string[] }[]> = {
  云南: [
    { name: "大理", counties: ["大理市", "祥云县", "宾川县"] },
    { name: "红河", counties: ["蒙自市", "建水县", "弥勒市"] },
    { name: "楚雄", counties: ["楚雄市", "南华县"] },
  ],
};
