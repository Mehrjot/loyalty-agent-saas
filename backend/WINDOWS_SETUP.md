# Running this project on a Windows laptop — step by step

Follow these in order. You only do steps 1–4 once.

---

## Step 1 — Install Node.js

1. Go to https://nodejs.org and download the **LTS** Windows Installer (.msi).
2. Run it, click Next through the defaults, Install, Finish.
3. Verify: open **Command Prompt** (press Start, type `cmd`, Enter) and run:
   ```
   node -v
   npm -v
   ```
   Both should print version numbers.

---

## Step 2 — Install MongoDB (Community Server)

1. Go to https://www.mongodb.com/try/download/community
2. Pick **Windows**, package **msi**, click Download.
3. Run the installer. Choose **Complete** setup type.
4. Keep **"Install MongoD as a Service"** checked (this makes Mongo start automatically).
5. Finish. MongoDB now runs in the background on port `27017`.

(Optional) To check it's running: open Command Prompt and run `net start MongoDB`.
If it says "service has already been started", you're good.

---

## Step 3 — Install MySQL

1. Go to https://dev.mysql.com/downloads/installer/
2. Download **MySQL Installer for Windows** (the larger "full" file).
3. Run it. Choose setup type **Developer Default** (or Server only).
4. During configuration:
   - Keep port `3306`.
   - Set a **root password** — WRITE IT DOWN. You will paste it into `.env`.
   - Choose to run MySQL as a Windows Service so it starts automatically.
5. Finish.

---

## Step 4 — Get the project ready

1. Unzip the project zip somewhere simple, e.g. `C:\Users\YourName\loyalty-agent`.
2. Open **Command Prompt** and go into the folder:
   ```
   cd C:\Users\YourName\loyalty-agent
   ```
   (Replace with wherever you unzipped it.)
3. Install dependencies:
   ```
   npm install
   ```
4. Create your config file from the example:
   ```
   copy .env.example .env
   ```
5. Open `.env` in Notepad:
   ```
   notepad .env
   ```
   Change this one line to your MySQL root password from Step 3:
   ```
   MYSQL_PASSWORD=your_mysql_password
   ```
   Leave `ANTHROPIC_API_KEY` blank — the app will run in MOCK mode and works
   fully offline. (If you have an Anthropic API key and want real AI output,
   paste it here.)
   Save and close Notepad.

---

## Step 5 — Seed sample customers into MySQL

```
npm run seed
```
You should see something like `[seed] inserted 10 customers`.

---

## Step 6 — Run the server

```
npm run dev
```
You should see:
```
[mongo] connected: ...
[mysql] connected & schema ready: loyalty_agent
[server] listening on http://localhost:4000
[server] LLM mode: MOCK (no API key)
```

Open a browser to http://localhost:4000/health — you should see
`{"status":"ok","llmMode":"mock"}`.

Leave this Command Prompt window open while you use the app.
Press `Ctrl + C` in it to stop the server.

---

## Step 7 — Test the APIs with Postman

1. Install Postman from https://www.postman.com/downloads/
2. Open Postman → **Import** (top left) → drag in `postman_collection.json`
   from the project folder.
3. A collection "AI-Native Loyalty Campaign Agent" appears on the left.
4. Run the requests in order, starting with **1. Create Campaign**. That request
   automatically remembers the new campaign's ID, so requests 3, 6, 7, 8, 9, 10
   just work without you copying anything.

Suggested order:
1. Create Campaign → gives you a campaign with AI-generated copy + segments
2. List Segments + Sizes → see how customers split across segments
3. Get Segment Customers (`at_risk`) → pulled live from MySQL
4. Recommend Offers → AI-generated personalized offers per segment
5. List Offers
6. Update Campaign Status → set to `active`
7. Record Engagement Event → log an "opened" event
8. Get Analytics → funnel + open/click/redeem rates

---

## Troubleshooting

- **`npm install` errors**: make sure Node installed correctly (`node -v`). Close
  and reopen Command Prompt after installing Node.
- **`[mongo] connection failed`**: MongoDB service isn't running. Run
  `net start MongoDB` in Command Prompt (you may need to open cmd as Administrator).
- **`[mysql] ... ER_ACCESS_DENIED`**: the `MYSQL_PASSWORD` in `.env` doesn't match
  the root password you set in Step 3. Fix it in `.env` and re-run.
- **Port 4000 already in use**: change `PORT=4000` in `.env` to e.g. `PORT=4100`,
  and use that port in Postman (`baseUrl`).
- **"'copy' is not recognized"**: you're in PowerShell, not Command Prompt. Use
  `Copy-Item .env.example .env` instead, or just open cmd.

---

## What's running where

- App / REST APIs: `http://localhost:4000`
- MongoDB: `localhost:27017` (campaigns, offers, engagement events)
- MySQL: `localhost:3306`, database `loyalty_agent` (customers)
