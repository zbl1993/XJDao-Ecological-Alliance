import { GEN_FARMS, GEN_PRODUCTS, GEN_RURAL_FARMS, GEN_RURAL_PRODUCTS, GEN_SHARES } from "@/seed/geo";
import type { Farm, Product, SeedActivity, Share } from "@/lib/types";

const BASE_FARMS: Farm[] = [
  {
    id: "farm1", name: "梨阳生态农园", province: "云南", city: "大理", district: "大理市",
    distanceKm: 4.8, rating: 4.9, hue: 128, csa: true, market: "eco",
    marketChoice: "eco", cert: "联盟参与式认证",
    certifications: [
      { id: "farm1-cert-1", kind: "alliance", certNo: "EA-2026-001", issuer: "生态联盟", validFrom: "2026-01-01", validTo: "2027-12-31", fileUrl: "/mock-files/certs/EA-2026-001.pdf", status: "approved" },
    ],
    creditRating: "A", socialContribution: 0.82, productPower: 0.88,
    serviceQuality: 0.86, reviewScoreOnline: 4.9, reviewScoreOffline: 4.8,
    acceptsRice: true,
    capacity: { areaMu: 46, seasonOutputKg: 12800, deliverableHouseholds: 120 },
    delivery: { modes: ["express","same-city","pickup"], rangeCodes: ["532900"], leadTimeDays: 2, coldChain: true, pickupAddress: "大理市古城区人民路 88 号" },
    shippingRules: [{ region: "云南", firstCents: 800, additionalCents: 400, freeOverCents: 9900 }, { region: "*", firstCents: 1200, additionalCents: 600, freeOverCents: 19900 }],
    slogan: "苍山下的四季菜园",
    description: "梨阳生态农园位于苍山脚下，采用露天种植与轮作方式，每周二、周五向联盟会员配送当季蔬菜。",
    notices: ["本周露天菠菜已上市，口感清甜","冬季配送时间调整为每周二、周五上午","支持自提：大理市古城区取菜点"],
  },
  {
    id: "farm2", name: "苍山脚下小院", province: "云南", city: "大理", district: "大理市",
    distanceKm: 6.2, rating: 4.8, hue: 96, csa: true, market: "eco",
    marketChoice: "eco", cert: "联盟参与式认证",
    certifications: [
      { id: "farm2-cert-1", kind: "alliance", certNo: "EA-2026-002", issuer: "生态联盟", validFrom: "2026-03-01", validTo: "2027-12-31", fileUrl: "/mock-files/certs/EA-2026-002.pdf", status: "approved" },
    ],
    creditRating: "A", socialContribution: 0.74, productPower: 0.8,
    serviceQuality: 0.82, reviewScoreOnline: 4.8, reviewScoreOffline: 4.7,
    acceptsRice: true,
    capacity: { areaMu: 18, seasonOutputKg: 5200, deliverableHouseholds: 60 },
    delivery: { modes: ["express","same-city","pickup"], rangeCodes: ["532900"], leadTimeDays: 2, coldChain: true, pickupAddress: "大理市大理镇苍山脚下" },
    shippingRules: [{ region: "云南", firstCents: 800, additionalCents: 400, freeOverCents: 9900 }, { region: "*", firstCents: 1200, additionalCents: 600, freeOverCents: 19900 }],
    slogan: "小院里的慢生长",
    description: "苍山脚下小院以家庭小农方式经营，主打叶菜与菌菇，全程不使用化学合成农药。",
    notices: ["菌菇上新：鲜香菇、杏鲍菇","小院开放参观需提前一天预约"],
  },
  {
    id: "farm3", name: "洱海西岸菜园", province: "云南", city: "大理", district: "大理市",
    distanceKm: 9.5, rating: 4.7, hue: 168, csa: true, market: "eco",
    marketChoice: "eco", cert: "联盟参与式认证",
    certifications: [
      { id: "farm3-cert-1", kind: "alliance", certNo: "EA-2026-003", issuer: "生态联盟", validFrom: "2026-05-15", validTo: "2027-06-30", fileUrl: "/mock-files/certs/EA-2026-003.pdf", status: "approved" },
    ],
    creditRating: "B", socialContribution: 0.68, productPower: 0.76,
    serviceQuality: 0.78, reviewScoreOnline: 4.7, reviewScoreOffline: 4.6,
    acceptsRice: true,
    capacity: { areaMu: 32, seasonOutputKg: 8600, deliverableHouseholds: 80 },
    delivery: { modes: ["express","same-city","pickup"], rangeCodes: ["532900"], leadTimeDays: 2, coldChain: true, pickupAddress: "大理市银桥镇西岸" },
    shippingRules: [{ region: "云南", firstCents: 800, additionalCents: 400, freeOverCents: 9900 }, { region: "*", firstCents: 1200, additionalCents: 600, freeOverCents: 19900 }],
    slogan: "洱海边的时令菜",
    description: "洱海西岸菜园坚持应季种植，提供季度蔬菜份额与单品类份额。",
    notices: ["洱海西岸采摘活动报名中","本月新增单品类番茄份额"],
  },
  {
    id: "farm4", name: "无量山合作社", province: "云南", city: "红河", district: "蒙自市",
    distanceKm: 42, rating: 4.6, hue: 42, csa: true, market: "eco",
    marketChoice: "eco", cert: "联盟参与式认证",
    certifications: [
      { id: "farm4-cert-1", kind: "alliance", certNo: "EA-2026-004", issuer: "生态联盟", validFrom: "2026-02-01", validTo: "2027-03-31", fileUrl: "/mock-files/certs/EA-2026-004.pdf", status: "approved" },
    ],
    creditRating: "A", socialContribution: 0.9, productPower: 0.7,
    serviceQuality: 0.72, reviewScoreOnline: 4.6, reviewScoreOffline: 4.5,
    acceptsRice: true,
    capacity: { areaMu: 120, seasonOutputKg: 26000, deliverableHouseholds: 200 },
    delivery: { modes: ["express","pickup"], rangeCodes: ["532500","532900"], leadTimeDays: 3, coldChain: false, pickupAddress: "蒙自市草坝镇合作社仓库" },
    shippingRules: [{ region: "云南", firstCents: 800, additionalCents: 400, freeOverCents: 9900 }, { region: "*", firstCents: 1200, additionalCents: 600, freeOverCents: 19900 }],
    slogan: "山货出山，合作共赢",
    description: "无量山合作社由 23 户农户组成，主推高山土豆、菌菇与冬储菜。",
    notices: ["冬储菜预订开始，合作社统一配送","高山土豆当季，量大可拼团"],
  },
  {
    id: "farm5", ownerSub: "aaron", name: "彝乡果园", province: "云南", city: "楚雄", district: "楚雄市",
    distanceKm: 88, rating: 4.6, hue: 24, csa: false, market: "rural",
    marketChoice: "rural", cert: "农家自产·未经认证",
    certifications: [
      { id: "farm5-cert-1", kind: "alliance", certNo: "EA-2025-019", issuer: "生态联盟", validFrom: "2025-01-01", validTo: "2026-10-31", fileUrl: "/mock-files/certs/EA-2025-019.pdf", status: "expired" },
    ],
    creditRating: "B", socialContribution: 0.55, productPower: 0.62,
    serviceQuality: 0.66, reviewScoreOnline: 4.6, reviewScoreOffline: 4.5,
    acceptsRice: false,
    capacity: { areaMu: 60, seasonOutputKg: 15000, deliverableHouseholds: 0 },
    delivery: { modes: ["express","pickup"], rangeCodes: ["532300"], leadTimeDays: 3, coldChain: false, pickupAddress: "楚雄市紫溪镇果园" },
    shippingRules: [{ region: "云南", firstCents: 800, additionalCents: 400, freeOverCents: 9900 }, { region: "*", firstCents: 1200, additionalCents: 600, freeOverCents: 19900 }],
    slogan: "彝族山乡的果园",
    description: "彝乡果园以水果种植为主，暂不开放 CSA 份额，主推时令水果礼盒；尚未取得联盟参与式认证，当前仅在农家市场上架。",
    notices: ["果园开放日：12 月第一个周末","冬季修剪体验活动筹备中"],
  },
];

const BASE_PRODUCTS: Product[] = [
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
  { id: "p031", title: "彝乡苹果", cat3: "苹果", priceCents: 1580, unit: "箱", rating: 4.7, sales: 90, farmId: "farm5" },
  { id: "p032", title: "彝乡梨", cat3: "梨", priceCents: 1380, unit: "箱", rating: 4.6, sales: 70, farmId: "farm5" },
  { id: "p033", title: "彝乡石榴", cat3: "石榴", priceCents: 1880, unit: "箱", rating: 4.6, sales: 60, farmId: "farm5" }
];

const BASE_SHARES: Share[] = [
  { id: "s1", farmId: "farm1", name: "季度蔬菜综合份额", priceCents: 39800, periodLabel: "12 期 · 每周配送 1 次", includes: ["每周 5 斤当季蔬菜", "品种不少于 6 种", "可调整配送时间", "含冬季根茎类"], deliveryDays: [6], deliveryRange: "云南省大理市（同城/自提）", refundRule: "未配送期数可按比例退款；已发生成本（种苗、人工）按 20% 计扣。" },
  { id: "s2", farmId: "farm2", name: "月度叶菜份额", priceCents: 12800, periodLabel: "4 期 · 每周配送 1 次", includes: ["每周 3 斤叶菜", "品种不少于 4 种", "支持自提", "可随时暂停一期"], deliveryDays: [6], deliveryRange: "云南省大理市（同城/自提）", refundRule: "未配送期数按比例退款；暂停期不计入已配送。" },
  { id: "s3", farmId: "farm3", name: "单品类番茄份额", priceCents: 8800, periodLabel: "6 期 · 每周配送 1 次", includes: ["每周 2 斤露天西红柿", "当季现摘", "可换小番茄一次", "含配送"], deliveryDays: [6], deliveryRange: "云南省大理市（同城）", refundRule: "未配送期数按比例退款；已配送期数不支持退款。" },
];

export const SEED_ACTIVITIES: SeedActivity[] = [
  { id: "a1", scope: "alliance", farmId: null, title: "冬储菜预订开始", summary: "联盟联合云南 5 家试点农场开启冬储菜预订，大白菜、土豆、萝卜等耐储品种按周配送，11 月 30 日前预订可优先排产。", startsAt: "2026-11-28T10:00:00+08:00" },
  { id: "a2", scope: "alliance", farmId: null, title: "大理生态农场开放日", summary: "12 月 6 日，梨阳生态农园、苍山脚下小院、洱海西岸菜园联合开放，可参观菜地、参与采收并现场品尝当季菜品。", startsAt: "2026-11-27T09:00:00+08:00" },
  { id: "a3", scope: "alliance", farmId: null, title: "联盟冬季菜品测评招募", summary: "招募 20 位会员参与冬季菜品测评，测评结果将用于农场次年种植计划与联盟扶持名额分配。", startsAt: "2026-11-26T14:30:00+08:00" },
  { id: "a4", scope: "farm", farmId: "farm1", title: "本周新到：露天菠菜", summary: "梨阳生态农园本周露天菠菜已到货，叶片厚实、口感清甜，联盟会员可享优先配送。", startsAt: "2026-11-29T08:00:00+08:00" },
  { id: "a5", scope: "farm", farmId: "farm2", title: "苍山小院菌菇上新", summary: "苍山脚下小院本周新增鲜香菇与杏鲍菇，菌棒来自合作社统一培育，数量有限。", startsAt: "2026-11-28T16:00:00+08:00" },
  { id: "a6", scope: "farm", farmId: "farm3", title: "洱海西岸冬日采摘", summary: "洱海西岸菜园本周开放冬日采摘时段，包含小番茄与秋葵，需提前在联盟预约。", startsAt: "2026-11-26T11:00:00+08:00" },
];

/** 真实连接联调用的测试 SKU：0 运费、0.10 元/次，折合 1 稻米；仅 INCLUDE_TEST_SKUS=1 时进入目录 */
const TEST_FARM: Farm = {
  id: "farm_test",
  name: "联调测试农场",
  province: "云南",
  city: "大理",
  district: "大理市",
  distanceKm: 0,
  rating: 5,
  hue: 205,
  csa: false,
  market: "eco",
  marketChoice: "eco",
  cert: "联调测试（不参与真实履约）",
  certifications: [],
  creditRating: "A",
  socialContribution: 0,
  productPower: 0,
  serviceQuality: 0,
  reviewScoreOnline: 5,
  reviewScoreOffline: 5,
  acceptsRice: true,
  capacity: { areaMu: 0, seasonOutputKg: 0, deliverableHouseholds: 0 },
  delivery: { modes: ["pickup"], rangeCodes: [], leadTimeDays: 1, coldChain: false, pickupAddress: "联调用，不发货" },
  shippingRules: [{ region: "*", firstCents: 0, additionalCents: 0, freeOverCents: 0 }],
  slogan: "仅用于真实连接联调",
  description: "真实连接联调用的虚拟商品：0 元运费、0.10 元一次，按当前换算等于 1 稻米。用于验证乡建DAO 稻米支付全链路（建单→收银台→回跳→交付幂等），不发货、不计入经营数据。",
  notices: ["仅联调使用，不发货", "支付 1 稻米即完成一次联调"],
};

const TEST_PRODUCT: Product = {
  id: "p_test_1rice",
  title: "联调测试商品（1 稻米）",
  cat3: "菠菜",
  priceCents: 10,
  unit: "1 次",
  rating: 5,
  sales: 0,
  farmId: "farm_test",
};

/** 测试 SKU 默认不进目录；真实连接实例用 INCLUDE_TEST_SKUS=1 打开，演示线不受影响 */
const INCLUDE_TEST_SKUS = process.env.INCLUDE_TEST_SKUS === "1";

export const FARMS: Farm[] = [...BASE_FARMS, ...GEN_FARMS, ...GEN_RURAL_FARMS, ...(INCLUDE_TEST_SKUS ? [TEST_FARM] : [])];
export const PRODUCTS: Product[] = [
  ...BASE_PRODUCTS,
  ...GEN_PRODUCTS.filter((p) => p.cat3 !== "苹果" && !BASE_PRODUCTS.some((b) => b.cat3 === p.cat3)),
  ...GEN_RURAL_PRODUCTS,
  ...(INCLUDE_TEST_SKUS ? [TEST_PRODUCT] : []),
];
export const SHARES: Share[] = [...BASE_SHARES, ...GEN_SHARES];

export { PROVINCES, PROVINCE_CITIES } from "@/seed/geo";
