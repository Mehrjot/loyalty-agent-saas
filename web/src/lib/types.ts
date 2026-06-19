// Types mirror the Loyalty Agent backend response shapes.
// Keeping them in one place makes the API client fully typed end-to-end.

export type CampaignStatus = "draft" | "active" | "paused" | "completed";
export type Channel = "email" | "sms" | "push" | "whatsapp";
export type EventType = "sent" | "opened" | "clicked" | "redeemed";

export type SegmentName =
  | "high_value"
  | "frequent_buyers"
  | "new_customers"
  | "at_risk"
  | "dormant";

export interface Campaign {
  _id: string;
  brand: string;
  goal: string;
  copy: string;
  recommendedSegments: string[];
  channels: string[];
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Offer {
  _id: string;
  campaignId: string;
  segment: string;
  title: string;
  description: string;
  discountPercent: number;
  validDays: number;
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  city: string;
  total_spend: number;
  orders_count: number;
  loyalty_tier: string;
  last_order_days_ago: number;
}

export interface SegmentsResponse {
  segments: string[];
  sizes: Record<string, number>;
}

export interface SegmentCustomersResponse {
  segment: string;
  count: number;
  customers: Customer[];
}

export interface AnalyticsResponse {
  campaignId: string;
  funnel: Record<EventType, number>;
  rates: {
    openRate: number;
    clickRate: number;
    redeemRate: number;
  };
}

export interface EngagementEvent {
  _id: string;
  campaignId: string;
  customerId: number;
  eventType: EventType;
  channel: string;
  createdAt: string;
}

export interface HealthResponse {
  status: string;
  llmMode: "mock" | "live";
}

// Additive backend endpoints (see backend/ patch in the README).
export interface CustomersResponse {
  count: number;
  customers: Customer[];
}

export interface OverviewResponse {
  totals: {
    customers: number;
    campaigns: number;
    offers: number;
    activeCampaigns: number;
  };
  segmentSizes: Record<string, number>;
  campaignsByStatus: Record<CampaignStatus, number>;
  funnel: Record<EventType, number>;
  recentCampaigns: Campaign[];
}
