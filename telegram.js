import { config } from './config.js';
import { upsertLead, setSelectedPlan } from './store.js';

const API = `https://api.telegram.org/bot${config.telegramToken}`;

async function telegram(method, body = {}) {
  if (!config.telegramToken) throw new Error('TELEGRAM_BOT_TOKEN não configurado.');

  const response = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });

  const payload = await response.json();
  if (!payload.ok) {
    throw new Error(`Telegram ${method}: ${payload.description || 'erro desconhecido'}`);
  }
  return payload.result;
}

function plansKeyboard() {
  return {
    inline_keyboard: config.plans.map((plan) => [
      {
        text: `${plan.name} — R$ ${plan.price.toFixed(2).replace('.', ',')}`,
        callback_data: `plan:${plan.id}`
      }
    ])
  };
}

async function sendStart(chatId) {
  const reply_markup = plansKeyboard();

  if (config.startPhotoUrl) {
    await telegram('sendPhoto', {
      chat_id: chatId,
      photo: config.startPhotoUrl,
      caption: config.startCopy,
      reply_markup
    });
    return;
  }

  await telegram('sendMessage', {
    chat_id: chatId,
    text: config.startCopy,
    reply_markup
  });
}

async function handleMessage(message) {
  if (!message?.from || !message?.chat) return;

  if (message.text === '/start' || message.text?.startsWith('/start ')) {
    upsertLead(message.from);
    await sendStart(message.chat.id);
  }
}

async function handleCallbackQuery(query) {
  const data = query.data || '';
  if (!data.startsWith('plan:')) return;

  const planId = data.slice('plan:'.length);
  const plan = config.plans.find((item) => item.id === planId);
  if (!plan) return;

  upsertLead(query.from);
  setSelectedPlan(query.from.id, plan.id);

  await telegram('answerCallbackQuery', {
    callback_query_id: query.id,
    text: `${plan.name} selecionado ✅`
  });

  await telegram('sendMessage', {
    chat_id: query.message.chat.id,
    text:
      `✅ Você selecionou *${plan.name}* por *R$ ${plan.price.toFixed(2).replace('.', ',')}*.\n\n` +
      'Nesta primeira versão de teste, a escolha já foi salva.\n' +
      'Próxima etapa: coletar telefone/e-mail/CPF e gerar o PIX pela Omega.',
    parse_mode: 'Markdown'
  });
}

export async function handleUpdate(update) {
  if (update.message) await handleMessage(update.message);
  if (update.callback_query) await handleCallbackQuery(update.callback_query);
}

export async function startPolling() {
  let offset = 0;
  console.log('🤖 Bot em modo polling. Envie /start no Telegram.');

  while (true) {
    try {
      const updates = await telegram('getUpdates', {
        offset,
        timeout: 30,
        allowed_updates: ['message', 'callback_query']
      });

      for (const update of updates) {
        offset = update.update_id + 1;
        await handleUpdate(update);
      }
    } catch (error) {
      console.error('Erro no polling:', error.message);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}
