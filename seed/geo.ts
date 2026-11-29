import { CATEGORIES } from "@/seed/catalog";
import type { Farm, Product, Share } from "@/lib/types";

export type GeoCity = { name: string; counties: string[] };
export type GeoProvince = { name: string; cities: GeoCity[] };

/** 省-市-县真实地名（摘取代表性产地，用于生成县级生态农场与配送范围） */
export const GEO: GeoProvince[] = [
  { name: "北京", cities: [{ name: "北京", counties: ["海淀区", "昌平区", "密云区"] }] },
  { name: "天津", cities: [{ name: "天津", counties: ["武清区", "蓟州区", "宁河区"] }] },
  { name: "河北", cities: [{ name: "石家庄", counties: ["正定县", "藁城区", "赵县"] }, { name: "保定", counties: ["涞水县", "阜平县", "易县"] }] },
  { name: "山西", cities: [{ name: "太原", counties: ["清徐县", "阳曲县"] }, { name: "晋中", counties: ["太谷区", "祁县", "平遥县"] }] },
  { name: "内蒙古", cities: [{ name: "呼和浩特", counties: ["武川县", "土默特左旗"] }, { name: "赤峰", counties: ["宁城县", "喀喇沁旗"] }] },
  { name: "辽宁", cities: [{ name: "沈阳", counties: ["新民市", "法库县"] }, { name: "大连", counties: ["庄河市", "瓦房店市"] }] },
  { name: "吉林", cities: [{ name: "长春", counties: ["农安县", "九台区"] }, { name: "吉林", counties: ["舒兰市", "蛟河市"] }] },
  { name: "黑龙江", cities: [{ name: "哈尔滨", counties: ["五常市", "宾县"] }, { name: "齐齐哈尔", counties: ["龙江县", "泰来县"] }] },
  { name: "上海", cities: [{ name: "上海", counties: ["崇明区", "青浦区", "金山区"] }] },
  { name: "江苏", cities: [{ name: "南京", counties: ["溧水区", "高淳区"] }, { name: "苏州", counties: ["昆山市", "吴江区"] }] },
  { name: "浙江", cities: [{ name: "杭州", counties: ["临安区", "桐庐县"] }, { name: "金华", counties: ["义乌市", "浦江县"] }] },
  { name: "安徽", cities: [{ name: "合肥", counties: ["肥东县", "长丰县"] }, { name: "黄山", counties: ["歙县", "黟县"] }] },
  { name: "福建", cities: [{ name: "福州", counties: ["闽侯县", "永泰县"] }, { name: "南平", counties: ["武夷山市", "建瓯市"] }] },
  { name: "江西", cities: [{ name: "南昌", counties: ["南昌县", "进贤县"] }, { name: "赣州", counties: ["信丰县", "于都县"] }] },
  { name: "山东", cities: [{ name: "济南", counties: ["章丘区", "平阴县"] }, { name: "烟台", counties: ["栖霞市", "龙口市"] }] },
  { name: "河南", cities: [{ name: "郑州", counties: ["中牟县", "新郑市"] }, { name: "洛阳", counties: ["偃师区", "孟津区", "栾川县"] }] },
  { name: "湖北", cities: [{ name: "武汉", counties: ["黄陂区", "新洲区"] }, { name: "宜昌", counties: ["秭归县", "长阳土家族自治县"] }] },
  { name: "湖南", cities: [{ name: "长沙", counties: ["长沙县", "宁乡市"] }, { name: "湘西", counties: ["凤凰县", "古丈县"] }] },
  { name: "广东", cities: [{ name: "广州", counties: ["从化区", "增城区"] }, { name: "梅州", counties: ["兴宁市", "大埔县"] }] },
  { name: "广西", cities: [{ name: "南宁", counties: ["武鸣区", "横州市"] }, { name: "桂林", counties: ["阳朔县", "龙胜各族自治县"] }] },
  { name: "海南", cities: [{ name: "海口", counties: ["琼山区", "澄迈县"] }, { name: "三亚", counties: ["崖州区", "乐东黎族自治县"] }] },
  { name: "重庆", cities: [{ name: "重庆", counties: ["潼南区", "开州区", "梁平区"] }] },
  { name: "四川", cities: [{ name: "成都", counties: ["蒲江县", "邛崃市"] }, { name: "雅安", counties: ["汉源县", "石棉县"] }] },
  { name: "贵州", cities: [{ name: "贵阳", counties: ["修文县", "开阳县"] }, { name: "遵义", counties: ["湄潭县", "凤冈县"] }] },
  { name: "云南", cities: [{ name: "大理", counties: ["大理市", "祥云县", "宾川县"] }, { name: "红河", counties: ["蒙自市", "建水县", "弥勒市"] }, { name: "楚雄", counties: ["楚雄市", "南华县"] }, { name: "曲靖", counties: ["麒麟区", "会泽县"] }, { name: "普洱", counties: ["思茅区", "景谷县"] }] },
  { name: "西藏", cities: [{ name: "拉萨", counties: ["堆龙德庆区", "林周县"] }, { name: "林芝", counties: ["波密县", "米林市"] }] },
  { name: "陕西", cities: [{ name: "西安", counties: ["鄠邑区", "周至县"] }, { name: "咸阳", counties: ["礼泉县", "旬邑县"] }] },
  { name: "甘肃", cities: [{ name: "兰州", counties: ["榆中县", "皋兰县"] }, { name: "定西", counties: ["岷县", "渭源县"] }] },
  { name: "青海", cities: [{ name: "西宁", counties: ["湟中区", "大通县"] }, { name: "海东", counties: ["互助土族自治县", "乐都区"] }] },
  { name: "宁夏", cities: [{ name: "银川", counties: ["贺兰县", "永宁县"] }, { name: "吴忠", counties: ["盐池县", "同心县"] }] },
  { name: "新疆", cities: [{ name: "乌鲁木齐", counties: ["乌鲁木齐县", "米东区"] }, { name: "伊犁", counties: ["伊宁县", "霍城县"] }] },
  { name: "香港", cities: [{ name: "香港", counties: ["元朗区", "大埔区"] }] },
  { name: "澳门", cities: [{ name: "澳门", counties: ["氹仔", "路环"] }] },
  { name: "台湾", cities: [{ name: "台北", counties: ["北投区", "士林区"] }, { name: "台南", counties: ["玉井区", "楠西区"] }] },
];

export const PROVINCES: string[] = GEO.map((p) => p.name);
export const PROVINCE_CITIES: Record<string, GeoCity[]> = Object.fromEntries(GEO.map((p) => [p.name, p.cities]));

const SUFFIXES = ["田园农场", "生态农场", "原乡农园", "山谷农场", "溪畔农场", "梯田农场", "禾田农庄", "青禾农场"];
const TEMPLATE_SLOGANS = [
  "山泉水灌溉，露地慢生长",
  "一季一收，只做当季鲜品",
  "小农户联合，按老法子种地",
  "从田埂到餐桌，不超过 24 小时",
  "不用化学合成农药，人工除草",
  "高山昼夜温差大，风味更足",
  "稻田鸭共作，土地越种越肥",
  "果园生草栽培，自然成熟采摘",
];
const TEMPLATE_DESCS = [
  "农场位于山间盆地，采用轮作与绿肥养地，主要供应当季蔬菜与杂粮。",
  "由返乡青年与本地农户联合经营，坚持人工除草、物理防虫，按周向联盟会员配送。",
  "农场保留老品种与自然农法，商品按成熟度分批采收，不催熟、不打蜡。",
  "基地海拔较高、昼夜温差明显，适合叶菜、根茎与高山水果生长。",
  "采用种养结合模式，畜禽粪污堆肥还田，形成小循环生态农场。",
];

/** 生成的县级生态农场（全部为生态市场、持联盟参与式认证；farm5 仍为唯一无证农家市场农场） */
export const GEN_FARMS: Farm[] = [];
let farmSeq = 6;
for (const province of GEO) {
  for (const city of province.cities) {
    for (const county of city.counties) {
      const i = farmSeq - 6;
      const short = county.replace(/(市|县|区|旗)$/, "").replace(/(土家族自治县|各族自治县|黎族自治县|壮族自治区)$/, "");
      const name = short + SUFFIXES[i % SUFFIXES.length];
      const hue = (96 + i * 37) % 360;
      const rating = Number((4.6 + (i % 5) * 0.1).toFixed(1));
      const csa = i % 6 === 0;
      const credit = (["A", "A", "B", "B", "C"] as const)[i % 5];
      GEN_FARMS.push({
        id: "farm" + farmSeq,
        name,
        province: province.name,
        city: city.name,
        district: county,
        distanceKm: Number((4 + ((i * 7) % 76) + 0.5).toFixed(1)),
        rating,
        hue,
        csa,
        market: "eco",
        marketChoice: "eco",
        cert: "联盟参与式认证",
        certifications: [
          {
            id: "farm" + farmSeq + "-cert-1",
            kind: "alliance",
            certNo: "EA-2026-" + String(100 + farmSeq),
            issuer: "生态联盟",
            validFrom: "2026-01-01",
            validTo: "2027-12-31",
            fileUrl: "/mock-files/certs/EA-2026-" + String(100 + farmSeq) + ".pdf",
            status: "approved",
          },
        ],
        creditRating: credit,
        socialContribution: Number((0.6 + (i % 7) * 0.04).toFixed(2)),
        productPower: Number((0.62 + (i % 6) * 0.05).toFixed(2)),
        serviceQuality: Number((0.65 + (i % 5) * 0.04).toFixed(2)),
        reviewScoreOnline: rating,
        reviewScoreOffline: Number((rating - 0.1).toFixed(1)),
        acceptsRice: true,
        capacity: { areaMu: 12 + (i * 3) % 60, seasonOutputKg: 3000 + (i * 173) % 12000, deliverableHouseholds: 30 + (i * 7) % 150 },
        delivery: {
          modes: i % 4 === 0 ? ["express", "same-city", "pickup"] : ["express", "same-city"],
          rangeCodes: [province.name === "云南" ? "532900" : "000000"],
          leadTimeDays: 2 + (i % 3),
          coldChain: i % 3 === 0,
          pickupAddress: city.name + county + " 联盟自提点",
        },
        shippingRules: [
          { region: province.name, firstCents: 800, additionalCents: 400, freeOverCents: 9900 },
          { region: "*", firstCents: 1200, additionalCents: 600, freeOverCents: 19900 },
        ],
        slogan: TEMPLATE_SLOGANS[i % TEMPLATE_SLOGANS.length],
        description: TEMPLATE_DESCS[i % TEMPLATE_DESCS.length] + "基地位于" + province.name + city.name + county + "。",
        notices: ["本周当季鲜品已上架", "支持同城配送与自提", "预售商品按成熟期分批发货"],
      });
      farmSeq += 1;
    }
  }
}

const CAT1_PREFIX: Record<string, string[]> = {
  蔬菜菌菇: ["当季", "露天", "高山", "精选"],
  米面粮油: ["新米", "农家", "古法", "原产地"],
  南北干菜: ["农家", "日晒", "传统", "精选"],
  肉禽蛋: ["散养", "土法", "山地", "农家"],
  水产品: ["鲜活", "生态", "湖区", "野生"],
  时令水果: ["当季", "高山", "自然熟", "精品"],
  坚果干货: ["原味", "手剥", "农家", "精选"],
  零食饮品: ["手工", "古法", "农家", "原味"],
  厨房调味: ["农家", "古法", "手工", "原味"],
  茶叶: ["明前", "高山", "古树", "春茶"],
  药食养生: ["野生", "仿野生", "产地", "精选"],
  宠物食品: ["天然", "无添加", "农场", "鲜制"],
  洗护用品: ["植萃", "手工", "天然", "茶籽"],
  亲肤衣物: ["纯棉", "亚麻", "草木染", "有机"],
  纺织家居: ["纯棉", "手织", "亚麻", "原色"],
  园艺农资: ["家庭", "阳台", "有机", "园艺"],
};

const PRICE_RANGE: Record<string, [number, number]> = {
  蔬菜菌菇: [600, 2600],
  米面粮油: [1200, 6800],
  肉禽蛋: [1600, 9800],
  水产品: [1800, 12800],
  时令水果: [1280, 6800],
  坚果干货: [1500, 7800],
  零食饮品: [1200, 5800],
  厨房调味: [800, 3800],
  茶叶: [6600, 36800],
  药食养生: [1800, 8800],
  宠物食品: [1800, 6800],
  洗护用品: [1200, 4800],
  亲肤衣物: [5800, 26800],
  纺织家居: [3800, 19800],
  园艺农资: [600, 5800],
  南北干菜: [1500, 6800],
};

function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + (ch.codePointAt(0) ?? 0)) % 997;
  return h;
}

const UNIT: Record<string, string> = {
  蔬菜菌菇: "500g",
  米面粮油: "2.5kg",
  肉禽蛋: "500g",
  水产品: "500g",
  时令水果: "500g",
  坚果干货: "250g",
  零食饮品: "份",
  厨房调味: "瓶",
  茶叶: "50g",
  药食养生: "250g",
  宠物食品: "袋",
  洗护用品: "瓶",
  亲肤衣物: "件",
  纺织家居: "件",
  园艺农资: "份",
  南北干菜: "250g",
};

const ALL_CAT3: { cat1: string; cat2: string; cat3: string }[] = [];
for (const c1 of CATEGORIES) {
  for (const c2 of c1.children) {
    for (const c3 of c2.items) ALL_CAT3.push({ cat1: c1.name, cat2: c2.name, cat3: c3.name });
  }
}

export const GEN_PRODUCTS: Product[] = [];
let productSeq = 101;
for (const entry of ALL_CAT3) {
  const h = hash(entry.cat3);
  const farm = GEN_FARMS[h % GEN_FARMS.length];
  const prefixes = CAT1_PREFIX[entry.cat1] ?? ["当季"];
  for (let k = 0; k < 2; k += 1) {
    const [lo, hi] = PRICE_RANGE[entry.cat1] ?? [800, 3000];
    const price = lo + ((h * (k + 3)) % Math.max(1, hi - lo));
    const title = prefixes[(h + k) % prefixes.length] + entry.cat3 + (k === 1 ? "·家庭装" : "");
    GEN_PRODUCTS.push({
      id: "p" + productSeq,
      title,
      cat3: entry.cat3,
      priceCents: Math.round(price / 10) * 10,
      unit: UNIT[entry.cat1] ?? "份",
      rating: Number((4.5 + ((h + k * 7) % 6) * 0.1).toFixed(1)),
      sales: 30 + ((h * 13 + k * 37) % 800),
      farmId: farm.id,
    });
    productSeq += 1;
  }
}

export const GEN_SHARES: Share[] = GEN_FARMS.filter((_, i) => i % 5 === 0)
  .slice(0, 10)
  .map((farm, i) => ({
    id: "s" + (101 + i),
    farmId: farm.id,
    name: ["季度蔬菜综合份额", "月度叶菜份额", "当季水果份额", "散养禽蛋份额"][i % 4] + "（" + farm.city + "）",
    priceCents: [39800, 12800, 22800, 9800][i % 4],
    periodLabel: ["12 期 · 每周配送 1 次", "4 期 · 每周配送 1 次", "6 期 · 每月配送 2 次", "6 期 · 每两周配送 1 次"][i % 4],
    includes: ["每周当季鲜品", "品种不少于 4 种", "可调整配送时间", "含配送"],
    deliveryDays: [6],
    deliveryRange: farm.province + farm.city + "（同城/自提）",
    refundRule: "未配送期数可按比例退款；已发生成本在份额协议中明确。",
  }));


/** 农家市场（未经认证）的县级家庭农场与土货商品，覆盖与生态市场相同的省/市/县 */
export const GEN_RURAL_FARMS: Farm[] = [];
let ruralSeq = 1001;
const RURAL_SUFFIX = ["农家小院", "家庭农场", "土货农庄", "山货农家", "田埂农场"];
const RURAL_DESC = [
  "家庭小农经营，自种自养，未申请联盟认证，商品按农家习惯分级。",
  "自家菜园与散养畜禽，少量多余收成拿到联盟农家市场售卖。",
  "山地小农，靠天吃饭，不施化学合成农药，但没有认证与检测报告。",
  "返乡家庭农场，种养结合，主要供应当地时令土货。",
];
for (const province of GEO) {
  for (const city of province.cities) {
    for (const county of city.counties) {
      const i = ruralSeq - 1001;
      const short = county.replace(/(市|县|区|旗)$/, "").replace(/(土家族自治县|各族自治县|黎族自治县|壮族自治区)$/, "");
      if (i % 2 === 1) { ruralSeq += 1; continue; }
      GEN_RURAL_FARMS.push({
        id: "farm" + ruralSeq,
        name: short + RURAL_SUFFIX[i % RURAL_SUFFIX.length],
        province: province.name,
        city: city.name,
        district: county,
        distanceKm: Number((6 + ((i * 11) % 70) + 0.4).toFixed(1)),
        rating: Number((4.3 + (i % 6) * 0.1).toFixed(1)),
        hue: (120 + i * 29) % 360,
        csa: false,
        market: "rural",
        marketChoice: "rural",
        cert: "未认证",
        certifications: [],
        creditRating: "C",
        socialContribution: Number((0.4 + (i % 5) * 0.04).toFixed(2)),
        productPower: Number((0.45 + (i % 6) * 0.04).toFixed(2)),
        serviceQuality: Number((0.5 + (i % 5) * 0.04).toFixed(2)),
        reviewScoreOnline: Number((4.3 + (i % 6) * 0.1).toFixed(1)),
        reviewScoreOffline: Number((4.2 + (i % 5) * 0.1).toFixed(1)),
        acceptsRice: false,
        capacity: { areaMu: 3 + (i * 2) % 15, seasonOutputKg: 300 + (i * 97) % 3000, deliverableHouseholds: 5 + (i * 3) % 30 },
        delivery: { modes: ["express", "pickup"], rangeCodes: ["000000"], leadTimeDays: 3 + (i % 3), coldChain: false, pickupAddress: city.name + county + " 农家自提" },
        shippingRules: [{ region: province.name, firstCents: 1000, additionalCents: 500, freeOverCents: 12900 }, { region: "*", firstCents: 1500, additionalCents: 700, freeOverCents: 22900 }],
        slogan: "自家种的，吃得放心",
        description: RURAL_DESC[i % RURAL_DESC.length] + "位于" + province.name + city.name + county + "。",
        notices: ["自家当季土货，量少售完即止", "支持快递与自提"],
      });
      ruralSeq += 1;
    }
  }
}

const RURAL_CAT3 = ["大白菜", "小白菜", "萝卜", "土豆", "番薯", "西红柿", "黄瓜", "南瓜", "玉米", "干豆角", "土鸡蛋", "鸭蛋", "蜂蜜", "红薯干", "大米", "花生油", "苹果", "梨", "草莓", "香菇", "木耳", "笋干", "梅干菜", "大蒜", "姜", "辣椒面", "花椒", "茶叶"];
export const GEN_RURAL_PRODUCTS: Product[] = [];
let ruralProductSeq = 1001;
for (let catIdx = 0; catIdx < RURAL_CAT3.length; catIdx += 1) {
  const cat3 = RURAL_CAT3[catIdx];
  for (let k = 0; k < 5; k += 1) {
    const farm = GEN_RURAL_FARMS[(catIdx * 7 + k * 11) % GEN_RURAL_FARMS.length];
    GEN_RURAL_PRODUCTS.push({
      id: "rp" + ruralProductSeq,
      title: "农家" + cat3 + (k === 0 ? "" : k === 1 ? "·土法装" : k === 2 ? "·家庭装" : k === 3 ? "·老品种" : "·散装"),
      cat3,
      priceCents: 600 + ((catIdx * 137 + k * 217) % 4200),
      unit: ["500g", "份", "袋", "盒", "斤"][k],
      rating: Number((4.2 + ((catIdx + k) % 5) * 0.1).toFixed(1)),
      sales: 10 + ((catIdx * 17 + k * 23) % 120),
      farmId: farm.id,
    });
    ruralProductSeq += 1;
  }
}
