import fs from 'node:fs';
import path from 'node:path';

function loadEnvFile() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return;

  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx < 0) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile();

export const config = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  botMode: process.env.BOT_MODE || 'polling',
  startPhotoUrl: process.env.START_PHOTO_URL || '',
  startCopy: process.env.START_COPY || '🔥 Bem-vindo! Escolha abaixo o plano que deseja acessar:',
  port: Number(process.env.PORT || 3000),
  plans: [
    {
      id: 'test_1',
      name: process.env.PLAN_1_NAME || 'Plano Teste 1',
      price: Number(process.env.PLAN_1_PRICE || 1)
    },
    {
      id: 'test_2',
      name: process.env.PLAN_2_NAME || 'Plano Teste 2',
      price: Number(process.env.PLAN_2_PRICE || 2)
    }
  ]
};
