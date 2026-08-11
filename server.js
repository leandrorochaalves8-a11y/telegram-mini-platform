import http from 'node:http';
import { config } from './config.js';
import { listLeads } from './store.js';
import { startPolling } from './telegram.js';

function htmlDashboard() {
  const leads = listLeads();
  const rows = leads
    .slice()
    .reverse()
    .map((lead) => `
      <tr>
        <td>${lead.telegramId}</td>
        <td>${escapeHtml([lead.firstName, lead.lastName].filter(Boolean).join(' '))}</td>
        <td>${escapeHtml(lead.username ? '@' + lead.username : '-')}</td>
        <td>${escapeHtml(lead.status || '-')}</td>
        <td>${escapeHtml(lead.selectedPlan || '-')}</td>
        <td>${escapeHtml(lead.updatedAt || '-')}</td>
      </tr>`)
    .join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Mini Plataforma Telegram</title>
  <style>
    body{font-family:Arial,sans-serif;background:#0f1115;color:#f4f4f5;margin:0;padding:32px}
    .wrap{max-width:1100px;margin:auto}
    .card{background:#181b21;border:1px solid #2a2f39;border-radius:16px;padding:20px;margin-bottom:18px}
    h1{margin-top:0}.muted{color:#a1a1aa}table{width:100%;border-collapse:collapse}
    th,td{text-align:left;padding:12px;border-bottom:1px solid #2a2f39;font-size:14px}
    .pill{display:inline-block;background:#242933;padding:6px 10px;border-radius:999px}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <h1>Mini Plataforma Telegram</h1>
      <p class="muted">V1 de teste — /start, lead salvo e escolha de plano.</p>
      <span class="pill">Leads: ${leads.length}</span>
    </div>
    <div class="card">
      <h2>Leads</h2>
      <table>
        <thead><tr><th>Telegram ID</th><th>Nome</th><th>Username</th><th>Status</th><th>Plano</th><th>Atualizado</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="6">Nenhum lead ainda. Envie /start no bot.</td></tr>'}</tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, mode: config.botMode }));
    return;
  }

  if (req.url === '/api/leads') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(listLeads(), null, 2));
    return;
  }

  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(htmlDashboard());
});

server.listen(config.port, () => {
  console.log(`🌐 Painel local: http://localhost:${config.port}`);
});

if (config.botMode === 'polling') {
  startPolling().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
} else {
  console.log('BOT_MODE=webhook ainda não está habilitado nesta V1. Use polling para o teste inicial.');
}
