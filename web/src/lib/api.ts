import type {
  AnalyticsResponse,
  Campaign,
  CampaignStatus,
  CustomersResponse,
  EngagementEvent,
  EventType,
  HealthResponse,
  Offer,
  OverviewResponse,
  SegmentCustomersResponse,
  SegmentsResponse,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Can't reach the API. Confirm the backend is running and NEXT_PUBLIC_API_URL is correct.",
      0
    );
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* keep default message */
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  // Health & platform
  health: () => request<HealthResponse>("/health"),

  // Dashboard aggregate (additive backend endpoint)
  overview: () => request<OverviewResponse>("/api/overview"),

  // Campaigns
  listCampaigns: () => request<Campaign[]>("/api/campaigns"),
  getCampaign: (id: string) => request<Campaign>(`/api/campaigns/${id}`),
  createCampaign: (input: {
    brand: string;
    goal: string;
    channels?: string[];
  }) =>
    request<Campaign>("/api/campaigns", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateCampaignStatus: (id: string, status: CampaignStatus) =>
    request<Campaign>(`/api/campaigns/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Segments
  getSegments: () => request<SegmentsResponse>("/api/segments"),
  getSegmentCustomers: (name: string) =>
    request<SegmentCustomersResponse>(`/api/segments/${name}/customers`),

  // Customers (additive backend endpoint)
  listCustomers: () => request<CustomersResponse>("/api/customers"),
  importCustomers: (csv: string) =>
    request<{ message: string; inserted: number; total: number; errors?: any[] }>(
      "/api/customers/import",
      { method: "POST", body: JSON.stringify({ csv }) }
    ),

  // Offers
  recommendOffers: (campaignId: string) =>
    request<{ campaignId: string; offers: Offer[] }>(
      `/api/campaigns/${campaignId}/offers/recommend`,
      { method: "POST" }
    ),
  listOffers: (campaignId: string) =>
    request<Offer[]>(`/api/campaigns/${campaignId}/offers`),

  // Engagement & analytics
  recordEngagement: (
    campaignId: string,
    input: { customerId: number; eventType: EventType; channel?: string }
  ) =>
    request<EngagementEvent>(`/api/campaigns/${campaignId}/engagement`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  getAnalytics: (campaignId: string) =>
    request<AnalyticsResponse>(`/api/campaigns/${campaignId}/analytics`),
};
