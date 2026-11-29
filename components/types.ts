export type CatItemData = { name: string; seasonMonths: number[]; count: number };
export type CatGroupData = { id: string; name: string; items: CatItemData[] };
export type Cat1Data = { id: string; name: string; children: CatGroupData[] };

export type ActivityPublishData = {
  status: "idle" | "synced" | "failed";
  uri?: string;
  postUrl?: string;
  error?: string;
};

export type ActivityData = {
  id: string;
  scope: "alliance" | "farm";
  farmId: string | null;
  title: string;
  summary: string;
  startsAt: string;
  publish: ActivityPublishData;
};

export type ProductData = {
  id: string;
  title: string;
  cat3: string;
  priceCents: number;
  unit: string;
  rating: number;
  sales: number;
  farmId: string;
  farmName: string;
  farmCity: string;
};

export type FarmData = {
  id: string;
  name: string;
  province: string;
  city: string;
  district: string;
  distanceKm: number;
  rating: number;
  hue: number;
  csa: boolean;
  cert: string;
  slogan: string;
  description: string;
  notices: string[];
  market: "eco" | "rural";
};
