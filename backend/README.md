# AI-Native Loyalty Campaign Agent

An AI-native marketing automation prototype that converts a brand's **campaign goal**
into **customer segments**, **personalized offers**, and **loyalty engagement workflows**.

Built with **TypeScript, Node.js, Express (REST APIs), MongoDB, MySQL, and LLM prompt workflows**.
Includes a **Postman collection** for testing.

---

## What it does

| Capability | Endpoint |
|---|---|
| Turn a brand goal into a campaign (LLM) | `POST /api/campaigns` |
| List / fetch campaigns | `GET /api/campaigns`, `GET /api/campaigns/:id` |
| Track campaign status | `PATCH /api/campaigns/:id/status` |
| Customer segmentation (MySQL) | `GET /api/segments`, `GET /api/segments/:name/customers` |
| Recommend personalized offers (LLM) | `POST /api/campaigns/:id/offers/recommend` |
| List offers | `GET /api/campaigns/:id/offers` |
| Record engagement events | `POST /api/campaigns/:id/engagement` |
| Engagement analytics (funnel + rates) | `GET /api/campaigns/:id/analytics` |

- **MongoDB** stores campaigns, offers, and engagement events.
- **MySQL** stores customers used for rule-based segmentation.
- **LLM** generates campaign copy and offer text. **Works with no API key** — it
  falls back to a built-in deterministic mock so you can run everything offline.

---

## Architecture (data flow)

```
Brand goal ──► LLM service ──► Campaign (MongoDB)
                                  │
                 recommendedSegments
                                  │
        MySQL customers ◄── Segmentation service
                                  │
                 LLM ──► Personalized Offers (MongoDB)
                                  │
            Engagement events ──► Analytics funnel (MongoDB)
```

---

## Requirements

- Node.js 18+ (LTS recommended)
- MongoDB running locally
- MySQL running locally

See `WINDOWS_SETUP.md` for a complete step-by-step Windows guide.

---

## Quick start

```bash
# 1. install
npm install

# 2. configure
copy .env.example .env       # Windows
# cp .env.example .env       # macOS/Linux
# then edit .env and set MYSQL_PASSWORD

# 3. seed MySQL with sample customers
npm run seed

# 4. run (dev mode with auto-reload)
npm run dev
```

Server starts on `http://localhost:4000`. Visit `http://localhost:4000/health`.

### Production build
```bash
npm run build
npm start
```

---

## LLM modes

- **Mock mode (default):** leave `ANTHROPIC_API_KEY` blank in `.env`. No network/API key needed.
- **Live mode:** set `ANTHROPIC_API_KEY` in `.env`. The app calls the Anthropic
  Messages API to generate campaign and offer copy.

---

## Testing with Postman

1. Open Postman → Import → select `postman_collection.json`.
2. Run requests top to bottom. Request #1 auto-saves the new `campaignId` into a
   collection variable, so the later requests work without copy-pasting IDs.

---

## Project structure

```
src/
  config/        env, mongo, mysql connections (+ auto schema)
  models/        Campaign, Offer, EngagementEvent (Mongoose)
  services/      llm.service, segmentation.service
  controllers/   campaign, segment, offer, engagement
  routes/        REST route definitions
  middleware/    error handling
  utils/         seed.ts (sample MySQL data)
  app.ts         express app
  server.ts      entrypoint
```

---

## License
MIT
