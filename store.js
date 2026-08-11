import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve('data');
const filePath = path.join(dataDir, 'leads.json');

function ensureStore() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, '[]', 'utf8');
}

function readAll() {
  ensureStore();
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function writeAll(leads) {
  ensureStore();
  fs.writeFileSync(filePath, JSON.stringify(leads, null, 2), 'utf8');
}

export function upsertLead(user) {
  const leads = readAll();
  const now = new Date().toISOString();
  const idx = leads.findIndex((lead) => String(lead.telegramId) === String(user.id));

  const next = {
    telegramId: user.id,
    firstName: user.first_name || '',
    lastName: user.last_name || '',
    username: user.username || '',
    languageCode: user.language_code || '',
    status: idx >= 0 ? leads[idx].status : 'new',
    selectedPlan: idx >= 0 ? leads[idx].selectedPlan : null,
    createdAt: idx >= 0 ? leads[idx].createdAt : now,
    updatedAt: now
  };

  if (idx >= 0) leads[idx] = { ...leads[idx], ...next };
  else leads.push(next);

  writeAll(leads);
  return next;
}

export function setSelectedPlan(telegramId, planId) {
  const leads = readAll();
  const idx = leads.findIndex((lead) => String(lead.telegramId) === String(telegramId));
  if (idx < 0) return null;

  leads[idx].selectedPlan = planId;
  leads[idx].status = 'plan_selected';
  leads[idx].updatedAt = new Date().toISOString();
  writeAll(leads);
  return leads[idx];
}

export function listLeads() {
  return readAll();
}
