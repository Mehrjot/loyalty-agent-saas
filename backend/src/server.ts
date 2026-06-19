import { createApp } from './app';
import { config } from './config';
import { connectMongo } from './config/mongo';
import { connectMysql } from './config/mysql';

async function main() {
  await connectMongo();
  await connectMysql();

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`[server] listening on http://localhost:${config.port}`);
    console.log(`[server] LLM mode: ${config.llm.mock ? 'MOCK (no API key)' : 'LIVE'}`);
  });
}

main().catch((err) => {
  console.error('[fatal] failed to start:', err.message);
  process.exit(1);
});
