/** 商品实拍图映射：按三级品类匹配 public/products 下的 CC0/Unsplash 实拍图；未匹配则回退手绘插画 */
const PHOTO: Record<string, string> = {
  西红柿: "/products/tomato.jpg", 番茄: "/products/tomato.jpg", 小番茄: "/products/tomato.jpg", 圣女果: "/products/tomato.jpg",
  土豆: "/products/potato.jpg", 马铃薯: "/products/potato.jpg", 洋芋: "/products/potato.jpg",
  胡萝卜: "/products/carrot.jpg",
  大白菜: "/products/cabbage.jpg", 小白菜: "/products/cabbage.jpg", 娃娃菜: "/products/cabbage.jpg", 菜心: "/products/leafy.jpg",
  油菜: "/products/leafy.jpg", 芥菜: "/products/kale.jpg", 生菜: "/products/leafy.jpg", 茼蒿菜: "/products/leafy.jpg",
  苋菜: "/products/leafy.jpg", 茴香: "/products/kale.jpg", 苦菊: "/products/kale.jpg", 空心菜: "/products/leafy.jpg",
  木耳菜: "/products/leafy.jpg", 菠菜: "/products/leafy.jpg", 上海青: "/products/leafy.jpg", 油麦菜: "/products/leafy.jpg",
  卷心菜: "/products/cabbage.jpg", 羽衣甘蓝: "/products/kale.jpg", 紫甘蓝: "/products/cabbage.jpg", 莴笋: "/products/leafy.jpg",
  丕蓝: "/products/cabbage.jpg", 香椿: "/products/leafy.jpg", 马齿苋: "/products/leafy.jpg", 婆婆丁: "/products/leafy.jpg",
  曲菜: "/products/leafy.jpg", 水芹菜: "/products/leafy.jpg", 香菜: "/products/leafy.jpg", 韭菜: "/products/leafy.jpg",
  韭黄: "/products/leafy.jpg",
  西兰花: "/products/broccoli.jpg", 花椰菜: "/products/cabbage.jpg",
  玉米: "/products/corn.jpg", 甜玉米: "/products/corn.jpg", 水果玉米: "/products/corn.jpg",
  平菇: "/products/mushroom.jpg", 杏鲍菇: "/products/mushroom.jpg", 香菇: "/products/mushroom.jpg", 金针菇: "/products/mushroom.jpg",
  木耳: "/products/mushroom.jpg", 银耳: "/products/mushroom.jpg", 干香菇: "/products/mushroom.jpg", 干木耳: "/products/mushroom.jpg", 银耳干: "/products/mushroom.jpg",
  大米: "/products/rice.jpg", 糙米: "/products/rice.jpg", 香米: "/products/rice.jpg", 糯米: "/products/rice.jpg", 黑米: "/products/rice.jpg",
  土鸡蛋: "/products/eggs.jpg", 鸭蛋: "/products/eggs.jpg", 鹌鹑蛋: "/products/eggs.jpg", 鹅蛋: "/products/eggs.jpg",
  咸鸭蛋: "/products/eggs.jpg", 皮蛋: "/products/eggs.jpg",
  草莓: "/products/strawberry.jpg", 苹果: "/products/apple.jpg",
  砂糖橘: "/products/orange.jpg", 脐橙: "/products/orange.jpg", 柚子: "/products/orange.jpg", 沃柑: "/products/orange.jpg", 柠檬: "/products/orange.jpg",
  葡萄干: "/products/grapes.jpg", 葡萄: "/products/grapes.jpg",
  蜂蜜: "/products/honey.jpg",
  生普洱: "/products/tea.jpg", 熟普洱: "/products/tea.jpg", 滇绿: "/products/tea.jpg", 毛峰: "/products/tea.jpg",
  碧螺春: "/products/tea.jpg", 滇红: "/products/tea.jpg", 正山小种: "/products/tea.jpg", 茉莉花茶: "/products/tea.jpg", 玫瑰花茶: "/products/tea.jpg", 花草茶: "/products/tea.jpg",
  黑猪五花: "/products/meat.jpg", 腊肉: "/products/meat.jpg", 土鸡: "/products/meat.jpg", 黄牛肉: "/products/meat.jpg", 羊肉: "/products/meat.jpg", 牛腩: "/products/meat.jpg", 香肠: "/products/meat.jpg",
  鲫鱼: "/products/fish.jpg", 草鱼: "/products/fish.jpg", 鲈鱼: "/products/fish.jpg", 鳜鱼: "/products/fish.jpg", 黄颡鱼: "/products/fish.jpg", 银鱼干: "/products/fish.jpg", 小鱼干: "/products/fish.jpg",
  黄瓜: "/products/cucumber.jpg", 西葫芦: "/products/cucumber.jpg", 冬瓜: "/products/cucumber.jpg", 苦瓜: "/products/cucumber.jpg",
  佛手瓜: "/products/cucumber.jpg", 丝瓜: "/products/cucumber.jpg",
  西瓜: "/products/watermelon.jpg", 甜瓜: "/products/watermelon.jpg", 哈密瓜: "/products/watermelon.jpg",
};

export function productPhoto(cat3?: string): string | undefined {
  return cat3 ? PHOTO[cat3] : undefined;
}
