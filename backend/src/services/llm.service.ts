import { config } from '../config';

interface CampaignPlan {
  copy: string;
  recommendedSegments: string[];
  channels: string[];
}

/**
 * Calls the Anthropic Messages API to turn a brand goal into a campaign plan.
 * If no API key is set, falls back to a deterministic local mock so the
 * project runs out-of-the-box.
 */
export async function generateCampaignPlan(
  brand: string,
  goal: string
): Promise<CampaignPlan> {
  if (config.llm.mock) {
    return mockPlan(brand, goal);
  }

  const prompt = `You are a loyalty marketing strategist for the brand "${brand}".
Campaign goal: "${goal}".
Return ONLY valid JSON (no markdown, no prose) with this exact shape:
{
  "copy": "<2-3 sentence marketing copy>",
  "recommendedSegments": ["<segment>", "..."],
  "channels": ["email" | "sms" | "push" | "whatsapp"]
}
Segments must be chosen from: high_value, at_risk, new_customers, frequent_buyers, dormant.`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': config.llm.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.llm.model,
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data: any = await res.json();
    const text: string = (data.content || [])
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('')
      .replace(/```json|```/g, '')
      .trim();

    const parsed = JSON.parse(text) as CampaignPlan;
    return {
      copy: parsed.copy || '',
      recommendedSegments: parsed.recommendedSegments || [],
      channels: parsed.channels || ['email'],
    };
  } catch (err) {
    console.warn('[llm] API call failed, using mock:', (err as Error).message);
    return mockPlan(brand, goal);
  }
}

/**
 * Generates a personalized offer for a given segment via LLM (or mock).
 */
export async function generateOfferCopy(
  brand: string,
  segment: string
): Promise<{ title: string; description: string }> {
  if (config.llm.mock) {
    return mockOffer(brand, segment);
  }

  const prompt = `Write a short loyalty offer for brand "${brand}" targeting the "${segment}" segment.
Return ONLY JSON: {"title": "...", "description": "..."}`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': config.llm.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.llm.model,
        max_tokens: 300,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data: any = await res.json();
    const text: string = (data.content || [])
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('')
      .replace(/```json|```/g, '')
      .trim();
    return JSON.parse(text);
  } catch (err) {
    console.warn('[llm] offer API failed, using mock:', (err as Error).message);
    return mockOffer(brand, segment);
  }
}

// ---------- Deterministic mock helpers (no API key needed) ----------

function mockPlan(brand: string, goal: string): CampaignPlan {
  const g = goal.toLowerCase();
  let segments = ['frequent_buyers', 'high_value'];
  let channels = ['email'];

  if (g.includes('win') || g.includes('back') || g.includes('churn')) {
    segments = ['at_risk', 'dormant'];
    channels = ['email', 'sms'];
  } else if (g.includes('new') || g.includes('acquire')) {
    segments = ['new_customers'];
    channels = ['email', 'push'];
  } else if (g.includes('spend') || g.includes('upsell') || g.includes('revenue')) {
    segments = ['high_value', 'frequent_buyers'];
    channels = ['email', 'whatsapp'];
  }

  return {
    copy: `${brand} presents an exclusive loyalty campaign built around your goal: "${goal}". Unlock rewards crafted just for you and enjoy benefits that grow with every purchase.`,
    recommendedSegments: segments,
    channels,
  };
}

function mockOffer(brand: string, segment: string) {
  const map: Record<string, { title: string; description: string }> = {
    high_value: {
      title: `${brand} VIP Reward`,
      description: 'Enjoy 20% off plus early access to new arrivals as a thank-you for being a top customer.',
    },
    at_risk: {
      title: `We miss you at ${brand}`,
      description: 'Come back and save 25% on your next order — your loyalty still counts.',
    },
    new_customers: {
      title: `Welcome to ${brand}`,
      description: 'Get 15% off your first purchase and start earning loyalty points today.',
    },
    frequent_buyers: {
      title: `${brand} Loyalty Boost`,
      description: 'Earn double points on every order this month plus a free gift at checkout.',
    },
    dormant: {
      title: `A gift from ${brand}`,
      description: "It's been a while — here is 30% off to welcome you back.",
    },
  };
  return map[segment] || {
    title: `${brand} Special Offer`,
    description: 'A personalized loyalty reward selected just for you.',
  };
}
