// 目录种子：16 个一级 / 蔬菜菌菇 12 个二级 / 79 个三级（照抄夜间施工指南 §3.3）
export type Cat3 = {
  id: string;
  name: string;
  seasonMonths: number[];
};

export type Cat2 = {
  id: string;
  name: string;
  items: Cat3[];
};

export type Cat1 = {
  id: string;
  name: string;
  children: Cat2[];
};

const WINTER = [11, 12, 1, 2, 3];
const SUMMER = [6, 7, 8];
const AUTUMN = [9, 10, 11];

const SEASON_OVERRIDES: Record<string, number[]> = {
  "西红柿": [6, 7, 8, 9, 10],
  "黄瓜": [5, 6, 7, 8, 9],
  "丝瓜": [6, 7, 8, 9],
  "苦瓜": [6, 7, 8],
  "南瓜": [8, 9, 10],
  "冬瓜": [8, 9, 10, 11],
  "西葫芦": [4, 5, 6, 7],
  "茄子": [6, 7, 8, 9],
  "青尖椒": [6, 7, 8, 9],
  "甜椒": [6, 7, 8, 9, 10],
  "秋葵": [6, 7, 8, 9],
  "玉米": [6, 7, 8, 9],
  "红尖椒": [7, 8, 9, 10],
  "朝天椒": [7, 8, 9, 10],
  "丝椒": [6, 7, 8, 9],
  "豇豆": [6, 7, 8, 9],
  "四季豆": [5, 6, 7, 8, 9],
  "扁豆": [6, 7, 8, 9],
  "毛豆": [6, 7, 8],
  "豌豆": [3, 4, 5, 11, 12],
  "茭白": [9, 10, 11],
  "莲藕": [9, 10, 11, 12],
  "水芹菜": [11, 12, 1, 2, 3],
  "香椿": [3, 4, 5],
  "芦笋": [3, 4, 5],
  "竹笋": [3, 4, 5, 6],
  "马齿苋": [6, 7, 8],
  "婆婆丁": [3, 4, 5],
  "曲菜": [4, 5, 6],
  "草莓": [12, 1, 2, 3],
  "蓝莓": [5, 6, 7],
  "砂糖橘": [11, 12, 1, 2],
  "脐橙": [11, 12, 1, 2],
  "柚子": [10, 11, 12],
  "苹果": [9, 10, 11, 12],
  "梨": [8, 9, 10, 11],
  "石榴": [8, 9, 10],
  "大闸蟹": [9, 10, 11, 12],
  "板栗": [9, 10, 11],
  "核桃": [9, 10, 11, 12],
  "红薯干": [10, 11, 12, 1],
  "生普洱": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  "熟普洱": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
};

function c3(name: string): Cat3 {
  return { id: name, name, seasonMonths: SEASON_OVERRIDES[name] ?? WINTER };
}

function group(id: string, name: string, names: string[]): Cat2 {
  return { id, name, items: names.map(c3) };
}

export const CATEGORIES: Cat1[] = [
  {
    id: "veg",
    name: "蔬菜菌菇",
    children: [
      group("leaf", "叶菜青菜类", ["大白菜", "小白菜", "娃娃菜", "菜心", "油菜", "芥菜", "生菜", "茼蒿菜", "苋菜", "茴香", "苦菊", "空心菜", "木耳菜", "菠菜", "上海青", "油麦菜"]),
      group("cabbage", "甘蓝类", ["西兰花", "花椰菜", "卷心菜", "羽衣甘蓝", "紫甘蓝"]),
      group("root", "根茎薯类", ["萝卜", "胡萝卜", "芹菜", "番薯", "甜菜根", "丕蓝", "莴笋", "土豆", "芋头", "山药"]),
      group("solanum", "茄果类", ["西红柿", "茄子", "青尖椒", "甜椒", "秋葵", "玉米", "红尖椒", "朝天椒", "丝椒"]),
      group("melon", "瓜类蔬菜", ["黄瓜", "西葫芦", "南瓜", "冬瓜", "苦瓜", "佛手瓜", "丝瓜"]),
      group("bean", "豆类蔬菜", ["豇豆", "四季豆", "扁豆", "毛豆", "豌豆"]),
      group("mushroom", "食用菌类", ["平菇", "杏鲍菇", "香菇", "金针菇", "木耳", "银耳"]),
      group("sprout", "芽苗类", ["黄豆芽", "绿豆芽"]),
      group("aquatic", "水生蔬菜", ["茭白", "莲藕", "水芹菜"]),
      group("perennial", "多年生蔬菜", ["香椿", "芦笋", "竹笋"]),
      group("wild", "野菜类", ["马齿苋", "婆婆丁", "曲菜"]),
      group("allium", "葱姜蒜类", ["香菜", "洋葱", "小葱", "大葱", "细香葱", "大蒜", "姜", "蒜苔", "韭菜", "韭黄"]),
    ],
  },
  {
    id: "grain",
    name: "米面粮油",
    children: [
      group("rice", "米类", ["大米", "糙米", "香米"]),
      group("oil", "食用油", ["菜籽油", "花生油", "山茶油"]),
    ],
  },
  {
    id: "dry",
    name: "南北干菜",
    children: [
      group("dried-veg", "干菜", ["笋干", "梅干菜", "干豆角"]),
      group("dried-mushroom", "菌干", ["干香菇", "干木耳", "银耳干"]),
    ],
  },
  {
    id: "meat",
    name: "肉禽蛋",
    children: [
      group("egg", "禽蛋", ["土鸡蛋", "鸭蛋", "鹌鹑蛋"]),
      group("poultry", "肉禽", ["土鸡", "黑猪五花", "腊肉"]),
    ],
  },
  {
    id: "aquatic",
    name: "水产品",
    children: [
      group("fish", "淡水鱼", ["鲫鱼", "草鱼", "鲈鱼"]),
      group("shrimp", "虾蟹", ["河虾", "大闸蟹"]),
    ],
  },
  {
    id: "fruit",
    name: "时令水果",
    children: [
      group("berry", "浆果", ["草莓", "蓝莓"]),
      group("citrus", "柑橘", ["砂糖橘", "脐橙", "柚子"]),
      group("pome", "仁果", ["苹果", "梨", "石榴"]),
    ],
  },
  {
    id: "nut",
    name: "坚果干货",
    children: [
      group("nuts", "坚果", ["核桃", "板栗", "腰果"]),
      group("dried-fruit", "干果", ["红枣", "葡萄干", "无花果干"]),
    ],
  },
  {
    id: "snack",
    name: "零食饮品",
    children: [
      group("snacks", "零食", ["红薯干", "米花糖", "山楂条"]),
      group("drinks", "饮品", ["蜂蜜", "花草茶", "酸梅汤"]),
    ],
  },
  {
    id: "seasoning",
    name: "厨房调味",
    children: [
      group("spice", "调味", ["花椒", "辣椒面", "豆瓣酱"]),
      group("ferment", "发酵", ["米醋", "酱油", "豆豉"]),
    ],
  },
  {
    id: "tea",
    name: "茶叶",
    children: [
      group("puer", "普洱", ["生普洱", "熟普洱"]),
      group("green-tea", "绿茶", ["滇绿", "毛峰", "碧螺春"]),
    ],
  },
  {
    id: "health",
    name: "药食养生",
    children: [
      group("herb", "药食", ["黄芪", "枸杞", "三七花"]),
      group("wellness", "养生", ["黑芝麻丸", "五谷粉"]),
    ],
  },
  {
    id: "pet",
    name: "宠物食品",
    children: [
      group("pet-food", "宠粮", ["鸡胸肉干", "鸭肉粒"]),
      group("pet-snack", "宠物零食", ["磨牙棒", "冻干鸡肉"]),
    ],
  },
  {
    id: "care",
    name: "洗护用品",
    children: [
      group("wash", "洗护", ["茶籽洗发水", "手工皂"]),
      group("clean", "清洁", ["皂角洗衣液", "竹纤维抹布"]),
    ],
  },
  {
    id: "cloth",
    name: "亲肤衣物",
    children: [
      group("wear", "衣物", ["纯棉T恤", "苎麻衬衫"]),
      group("sock", "袜品", ["棉袜", "羊毛袜"]),
    ],
  },
  {
    id: "home",
    name: "纺织家居",
    children: [
      group("bedding", "床品", ["亚麻床单", "棉被"]),
      group("fabric", "布艺", ["粗布餐垫", "抱枕套"]),
    ],
  },
  {
    id: "garden",
    name: "园艺农资",
    children: [
      group("tool", "园艺工具", ["小铲", "修枝剪"]),
      group("seed", "种子", ["番茄种子", "生菜种子"]),
      group("fertilizer", "肥料", ["羊粪肥", "堆肥"]),
    ],
  },
];

/** 补充的非蔬菜类二级/三级目录（真实品类，用于撑起销售站点目录结构） */
const EXTRA_GROUPS: Record<string, { id: string; name: string; names: string[] }[]> = {
  grain: [
    { id: "flour", name: "面类", names: ["面粉", "挂面", "荞麦面", "馒头"] },
    { id: "coarse", name: "杂粮", names: ["小米", "玉米糁", "燕麦米", "红豆", "绿豆"] },
  ],
  dry: [
    { id: "sea-dry", name: "海产干货", names: ["紫菜", "海带", "虾皮"] },
    { id: "mountain-dry", name: "山货干菜", names: ["干笋", "干蕨菜", "萝卜干"] },
  ],
  meat: [
    { id: "egg2", name: "蛋品", names: ["鹅蛋", "咸鸭蛋", "皮蛋"] },
    { id: "red-meat", name: "牛羊肉", names: ["黄牛肉", "羊肉", "牛腩"] },
  ],
  aquatic: [
    { id: "shell", name: "贝类", names: ["花蛤", "蛏子", "牡蛎"] },
    { id: "fish-dry", name: "鱼干", names: ["银鱼干", "虾皮", "小鱼干"] },
  ],
  fruit: [
    { id: "stone", name: "核果", names: ["水蜜桃", "李子", "杏", "樱桃"] },
    { id: "tropical", name: "热带水果", names: ["芒果", "荔枝", "龙眼", "香蕉", "火龙果", "百香果"] },
    { id: "melon-fruit", name: "瓜果", names: ["西瓜", "甜瓜", "哈密瓜"] },
  ],
  nut: [
    { id: "roasted", name: "坚果炒货", names: ["巴旦木", "开心果", "碧根果", "夏威夷果"] },
    { id: "dried-fruit2", name: "果干", names: ["桂圆干", "柿饼", "杏干"] },
  ],
  snack: [
    { id: "snack2", name: "休闲零食", names: ["果脯", "锅巴", "麻花"] },
    { id: "drink2", name: "饮品", names: ["果汁", "米酒", "豆浆粉"] },
  ],
  seasoning: [
    { id: "spice2", name: "香辛料", names: ["八角", "桂皮", "胡椒", "孜然"] },
    { id: "sauce2", name: "酱料", names: ["腐乳", "料酒", "甜面酱"] },
  ],
  tea: [
    { id: "black-tea", name: "红茶", names: ["滇红", "正山小种"] },
    { id: "flower-tea", name: "花茶", names: ["茉莉花茶", "玫瑰花茶"] },
  ],
  health: [
    { id: "herb2", name: "药食同源", names: ["山药片", "茯苓", "陈皮"] },
    { id: "wellness2", name: "养生食品", names: ["红枣夹核桃", "芝麻糊"] },
  ],
  pet: [
    { id: "pet-staple", name: "宠物主粮", names: ["狗粮", "猫粮"] },
    { id: "pet-care", name: "宠物用品", names: ["猫砂", "宠物沐浴露"] },
  ],
  care: [
    { id: "wash2", name: "身体洗护", names: ["艾草沐浴露", "茶籽护发素"] },
    { id: "clean2", name: "家居清洁", names: ["天然洗洁精", "洗衣皂"] },
  ],
  cloth: [
    { id: "wear2", name: "成衣", names: ["棉麻长裤", "亚麻连衣裙"] },
    { id: "homewear", name: "家居服", names: ["家居服套装", "棉质内衣"] },
  ],
  home: [
    { id: "bedding2", name: "被枕", names: ["棉花被芯", "荞麦枕头"] },
    { id: "fabric2", name: "布艺", names: ["桌布", "门帘", "茶巾"] },
  ],
  garden: [
    { id: "tool2", name: "园艺工具", names: ["喷壶", "园艺手套"] },
    { id: "seed2", name: "菜种", names: ["黄瓜种子", "辣椒种子"] },
    { id: "fertilizer2", name: "有机肥", names: ["蚯蚓粪肥", "草木灰"] },
  ],
};

for (const cat1 of CATEGORIES) {
  const extras = EXTRA_GROUPS[cat1.id];
  if (!extras) continue;
  for (const extra of extras) {
    if (cat1.children.some((g) => g.id === extra.id)) continue;
    cat1.children.push(group(extra.id, extra.name, extra.names));
  }
}

export function getCat1(key: string): Cat1 | undefined {
  return CATEGORIES.find((c) => c.id === key || c.name === key);
}

export function findCat3(key: string): { cat1: Cat1; cat2: Cat2; cat3: Cat3 } | undefined {
  for (const cat1 of CATEGORIES) {
    for (const cat2 of cat1.children) {
      for (const cat3 of cat2.items) {
        if (cat3.id === key || cat3.name === key) return { cat1, cat2, cat3 };
      }
    }
  }
  return undefined;
}

export function allCat3(): { cat1: Cat1; cat2: Cat2; cat3: Cat3 }[] {
  const out: { cat1: Cat1; cat2: Cat2; cat3: Cat3 }[] = [];
  for (const cat1 of CATEGORIES) {
    for (const cat2 of cat1.children) {
      for (const cat3 of cat2.items) out.push({ cat1, cat2, cat3 });
    }
  }
  return out;
}

export const CAT3_NAMES = new Set(allCat3().map((x) => x.cat3.name));

export const CAT1_NAMES = CATEGORIES.map((c) => c.name);
