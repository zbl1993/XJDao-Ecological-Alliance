// 全局类型定义
export type User = {
  id: string;
  sub: string;
  handle: string;
  displayName: string;
  avatarHue: number;
  createdAt: number;
};

export type Session = {
  id: string;
  userId: string | null;
  accessToken: string | null;
  scopes: string[];
  tokenExpiresAt: number | null;
  pendingState: string | null;
  pendingVerifier: string | null;
  pendingNext: string | null;
  pendingScopes: string | null;
  createdAt: number;
  expiresAt: number;
};

export type ShippingRule = {
  region: string;
  firstCents: number;
  additionalCents: number;
  freeOverCents: number;
};

export type ShippingLine = {
  farmId: string;
  farmName: string;
  goodsCents: number;
  shippingCents: number;
  leadTimeDays: number;
  modes: string[];
};

export type OrderFulfillment = {
  status: "pending" | "delayed" | "shipped" | "delivered" | "refunding";
  carrier?: string;
  trackingNo?: string;
  shippedAt?: number;
  deliveredAt?: number;
  delayReason?: string;
};

export type AfterSalesHistoryEntry = {
  status: "pending" | "approved" | "rejected";
  at: number;
  actorSub?: string;
  reply?: string;
};

export type AfterSalesRequest = {
  id: string;
  orderId: string;
  sub: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
  reviewedAt?: number;
  reviewerSub?: string;
  reply?: string;
  history: AfterSalesHistoryEntry[];
};

export type FarmCertification = {
  id: string;
  kind: "organic" | "alliance";
  certNo: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  fileUrl: string;
  status: "draft" | "pending" | "approved" | "rejected" | "expired";
};

export type Farm = {
  id: string;
  ownerSub?: string;
  name: string;
  province: string;
  city: string;
  district: string;
  distanceKm: number;
  rating: number;
  hue: number;
  csa: boolean;
  market: "eco" | "rural";
  marketChoice: "eco" | "rural";
  cert: string;
  certifications: FarmCertification[];
  creditRating: "A" | "B" | "C" | "D";
  socialContribution: number;
  productPower: number;
  serviceQuality: number;
  reviewScoreOnline: number;
  reviewScoreOffline: number;
  acceptsRice: boolean;
  capacity: { areaMu?: number; seasonOutputKg?: number; deliverableHouseholds?: number };
  delivery: { modes: string[]; rangeCodes: string[]; leadTimeDays: number; coldChain: boolean; pickupAddress?: string };
  shippingRules: ShippingRule[];
  slogan: string;
  description: string;
  notices: string[];
};

export type Product = {
  id: string;
  title: string;
  cat3: string;
  priceCents: number;
  unit: string;
  rating: number;
  sales: number;
  farmId: string;
  /** 联盟扶持（§7.6）：后台配置位，缺省时按稳定派生值占位 */
  allianceSupported?: boolean;
};

export type Share = {
  id: string;
  farmId: string;
  name: string;
  priceCents: number;
  periodLabel: string;
  includes: string[];
  deliveryDays?: number[];
  deliveryRange?: string;
  refundRule?: string;
};

export type SeedActivity = {
  id: string;
  scope: "alliance" | "farm";
  farmId: string | null;
  title: string;
  summary: string;
  startsAt: string;
};

export type PublishState = {
  status: "idle" | "synced" | "failed";
  key?: string;
  uri?: string;
  cid?: string;
  postUrl?: string;
  at?: number;
  error?: string;
};

export type Activity = SeedActivity & { publish: PublishState };

export type OrderItem = {
  kind?: "product" | "share";
  productId: string;
  title: string;
  priceCents: number;
  qty: number;
  unit: string;
  farmId: string;
  farmName: string;
  cat3: string;
};

export type VerifyChecks = {
  id: boolean;
  external: boolean;
  point: boolean;
  amount: boolean;
  status: boolean;
};

export type Order = {
  id: string;
  userId: string;
  items: OrderItem[];
  amountCents: number;
  status: "unpaid" | "paid" | "expired";
  ricePaymentId: string | null;
  transactionId: string | null;
  fulfillmentStatus: "pending" | "done";
  createdAt: number;
  paidAt?: number;
  agreementVersion?: string;
  agreementAcceptedAt?: number;
  shareAgreementVersion?: string;
  channel?: "rice" | "fiat";
  goodsCents?: number;
  shippingFeeCents?: number;
  totalCents?: number;
  shipping?: ShippingLine[];
  fulfillment?: OrderFulfillment;
  lastVerification?: { ok: boolean; checks: VerifyChecks; at: number };
  deliveryAddress?: DeliveryAddressSnapshot;
};

export type PaymentAttempt = {
  id: string;
  orderId: string;
  externalOrderId: string;
  ricePaymentId: string | null;
  pointId: string | null;
  amountRice: string;
  status: "pending" | "succeeded" | "expired" | "failed";
  transactionId: string | null;
  expiresAt: number;
  createdAt: number;
};

export type PublishRecord = {
  id: string;
  activityId: string;
  uri: string;
  cid: string;
  postUrl: string;
  at: number;
  key: string;
};

export type Delivery = {
  id: string;
  orderId: string;
  attemptId: string;
  transactionId: string;
  at: number;
};

export type MockUser = {
  sub: string;
  handle: string;
  name: string;
  riceBalance: number;
};

export type MockWallet = {
  sub: string;
  balance: number;
  updatedAt: number;
};

export type MockToken = {
  token: string;
  sub: string;
  scopes: string[];
  expiresAt: number;
};

export type MockCode = {
  code: string;
  sub: string;
  challenge: string;
  clientId: string;
  redirectUri: string;
  scopes: string[];
  used: boolean;
  expiresAt: number;
};

export type MockIntent = {
  id: string;
  externalOrderId: string;
  amount: string;
  pointId: string;
  status: "pending" | "succeeded" | "expired" | "cancelled";
  transactionId: string | null;
  expiresAt: number;
  token: string;
  createdAt: number;
  paidAt?: number;
};

export type MockPost = {
  uri: string;
  cid: string;
  text: string;
  article: Record<string, unknown> | null;
  sub: string;
  createdAt: number;
  idemKey: string;
};

export type ReviewRecord = {
  id: string;
  orderId: string;
  sub: string;
  farmId: string;
  productId: string;
  rating: number;
  text: string;
  channel: "online" | "offline";
  createdAt: number;
  status: "approved" | "hidden";
};

export type CertRequest = {
  id: string;
  farmId: string;
  sub: string;
  kind: "organic" | "alliance";
  certNo: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  fileName: string;
  fileSize: number;
  storedName: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: number;
  reviewedAt?: number;
  reviewerSub?: string;
  rejectReason?: string;
};

export type LegalSection = {
  id?: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalDoc = {
  slug: string;
  title: string;
  updatedAt: string;
  version: string;
  intro: string;
  sections: LegalSection[];
};

export type LegalDocument = LegalDoc & {
  id: string;
  effectiveAt: number;
  status: "draft" | "published" | "archived";
  updatedBy?: string;
  createdAt: number;
};

export type SearchAlias = {
  id: string;
  alias: string;
  targets: string[];
  weight: number;
  enabled: boolean;
  updatedAt: number;
};

export type CaseStatus = "triggered" | "notified" | "appealing" | "effective" | "archived" | "dismissed";
export type CaseTrigger = "rule" | "report" | "manual";
export type CaseTargetType = "farm" | "product" | "review" | "activity";

export type CaseTimelineEntry = {
  status: CaseStatus;
  at: number;
  actorSub?: string;
  note?: string;
};

export type CaseRecord = {
  id: string;
  targetType: CaseTargetType;
  targetId: string;
  farmId?: string;
  trigger: CaseTrigger;
  reason: string;
  status: CaseStatus;
  createdAt: number;
  updatedAt: number;
  timeline: CaseTimelineEntry[];
  appealDeadline?: number;
  effectiveAt?: number;
  archivedAt?: number;
};

export type FeedbackType = "product" | "logistics" | "aftersales" | "feature" | "other";
export type FeedbackStatus = "pending" | "in_progress" | "resolved" | "closed";

export type FeedbackReply = {
  at: number;
  actorSub?: string;
  content: string;
};

export type FeedbackTicket = {
  id: string;
  userId: string | null;
  sub: string | null;
  type: FeedbackType;
  content: string;
  orderId?: string;
  contact?: string;
  status: FeedbackStatus;
  createdAt: number;
  updatedAt: number;
  handledAt?: number;
  replies: FeedbackReply[];
};

export type Address = {
  id: string;
  userId: string;
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  label?: string;
  isDefault: boolean;
  createdAt: number;
  updatedAt: number;
};

export type DeliveryAddressSnapshot = {
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
};

export type DeliveryScheduleStatus = "planned" | "delivered" | "skipped" | "rescheduled";

export type DeliverySchedule = {
  id: string;
  userId: string;
  orderId: string;
  shareId: string;
  farmId: string;
  periodIndex: number;
  plannedDate: string;
  plannedAt: number;
  actualAt?: number;
  status: DeliveryScheduleStatus;
  note?: string;
  createdAt: number;
};

export type CertificationHistoryAction = "submitted" | "approved" | "rejected" | "expired" | "market_switched";

export type CertificationSnapshot = {
  kind: "organic" | "alliance";
  certNo: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  fileName?: string;
  fileSize?: number;
};

export type CertificationHistoryEntry = {
  id: string;
  farmId: string;
  requestId?: string;
  action: CertificationHistoryAction;
  at: number;
  actorSub?: string;
  snapshot?: CertificationSnapshot;
  note?: string;
  meta?: Record<string, string | number | boolean>;
};

export type CommissionRow = {
  orderId: string;
  paidAt: number;
  farmId: string;
  farmName: string;
  channel: "rice" | "fiat";
  goodsCents: number;
  shippingFeeCents: number;
  baseCents: number;
  rate: number;
  commissionCents: number;
  status: string;
};

export type CommissionTotals = {
  rows: number;
  goodsCents: number;
  shippingFeeCents: number;
  fiatBaseCents: number;
  riceBaseCents: number;
  commissionCents: number;
};

export type CommissionSettlement = {
  id: string;
  month: string;
  generatedAt: number;
  generatedBy?: string;
  rows: CommissionRow[];
  totals: CommissionTotals;
  exportedAt?: number;
  exportCount?: number;
};

export type QuotaRule = {
  id: string;
  farmId: string;
  cat3: string;
  limit: number;
  period: "lifetime" | "monthly" | "daily";
  note?: string;
  updatedAt: number;
};

export type QuotaUsage = {
  id: string;
  farmId: string;
  cat3: string;
  periodKey: string;
  used: number;
  updatedAt: number;
};

export type NotificationChannel = "inbox" | "sms" | "push";
export type NotificationPreferenceType = NotificationType | "all";

export type NotificationPreference = {
  id: string;
  userId: string;
  channel: NotificationChannel;
  type: NotificationPreferenceType;
  enabled: boolean;
  updatedAt: number;
};

export type OrderEventType =
  | "created"
  | "paid"
  | "payment_failed"
  | "payment_expired"
  | "shipped"
  | "delayed"
  | "delivered"
  | "refunding"
  | "after_sales_submitted"
  | "after_sales_approved"
  | "after_sales_rejected"
  | "reviewed";

export type OrderEvent = {
  id: string;
  orderId: string;
  type: OrderEventType;
  at: number;
  actorSub?: string;
  meta?: Record<string, string | number | boolean>;
};

export type NotificationType = "payment" | "logistics" | "aftersales" | "system";

export type Notification = {
  id: string;
  userId: string;
  sub: string;
  type: NotificationType;
  title: string;
  body: string;
  orderId?: string;
  readAt: number | null;
  createdAt: number;
  channel: "inbox" | "sms" | "push";
  meta?: Record<string, string | number | boolean>;
};

export type FarmOverride = {
  farmId: string;
  marketChoice?: "eco" | "rural";
  certifications?: FarmCertification[];
};

export type Db = {
  users: User[];
  sessions: Session[];
  orders: Order[];
  paymentAttempts: PaymentAttempt[];
  activities: Activity[];
  publishRecords: PublishRecord[];
  deliveries: Delivery[];
  certRequests: CertRequest[];
  farmOverrides: FarmOverride[];
  afterSales: AfterSalesRequest[];
  reviews: ReviewRecord[];
  notifications: Notification[];
  orderEvents: OrderEvent[];
  quotaRules: QuotaRule[];
  quotaUsages: QuotaUsage[];
  commissionSettlements: CommissionSettlement[];
  certificationHistory: CertificationHistoryEntry[];
  notificationPreferences: NotificationPreference[];
  deliverySchedules: DeliverySchedule[];
  searchAliases: SearchAlias[];
  legalDocuments: LegalDocument[];
  addresses: Address[];
  feedbackTickets: FeedbackTicket[];
  caseRecords: CaseRecord[];
  mock: {
    users: MockUser[];
    tokens: MockToken[];
    codes: MockCode[];
    intents: MockIntent[];
    posts: MockPost[];
    wallets: MockWallet[];
  };
};
