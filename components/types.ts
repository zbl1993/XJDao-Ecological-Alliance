export type CatItemData = { name: string; seasonMonths: number[]; count: number };
export type CatGroupData = { id: string; name: string; items: CatItemData[] };
export type Cat1Data = { id: string; name: string; supply?: number; children: CatGroupData[] };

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
  kind?: "product" | "share";
  farmAcceptsRice?: boolean;
  farmCreditRating?: "A" | "B" | "C" | "D";
  quotaLimit?: number;
  quotaUsed?: number;
  quotaRemaining?: number;
  quotaState?: "ON_SALE" | "NEAR_LIMIT" | "LIMITED";
  quotaMessage?: string;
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
  reviewCount?: number;
  allianceSupported?: boolean;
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
  creditRating: "A" | "B" | "C" | "D";
  reviewScoreOnline?: number;
  reviewScoreOffline?: number;
  socialContribution: number;
  productPower: number;
  serviceQuality: number;
  acceptsRice: boolean;
  delivery: { modes: string[]; rangeCodes: string[]; leadTimeDays: number; coldChain: boolean; pickupAddress?: string };
  shippingRules: { region: string; firstCents: number; additionalCents: number; freeOverCents: number }[];
};
