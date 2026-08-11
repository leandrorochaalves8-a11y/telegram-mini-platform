# Mini Plataforma Telegram — V1 de teste

Essa primeira versão faz o básico que combinamos:

- recebe `/start`;
- salva o lead localmente;
- envia uma copy inicial;
- opcionalmente envia uma foto;
- mostra 2 planos de teste em botões;
- salva qual plano o lead escolheu;
- mostra os leads num painel local simples.

> Nesta V1 ainda **não** existe integração com a Omega. A próxima etapa será coleta de telefone/e-mail/CPF + geração do PIX + webhook `TRANSACTION_PAID`.

## 1. Requisito

Instale Node.js 20 ou superior.

## 2. Configure o bot

Copie `.env.example` para `.env`:

```bash
copy .env.example .env
```

No `.env`, coloque **um token novo** do BotFather:

```env
TELEGRAM_BOT_TOKEN=COLE_SEU_TOKEN_NOVO_AQUI
```

Não compartilhe esse token e não envie o `.env` para GitHub.

## 3. Rodar

Não há dependências externas nesta V1.

```bash
npm run dev
```

Você deve ver:

```text
🌐 Painel local: http://localhost:3000
🤖 Bot em modo polling. Envie /start no Telegram.
```

## 4. Testar

1. Abra seu bot no Telegram.
2. Envie `/start`.
3. Confira a copy e os botões dos planos.
4. Clique em um plano.
5. Abra `http://localhost:3000` no navegador.
6. O lead e o plano escolhido devem aparecer no painel.

Os dados de teste ficam em `data/leads.json`.

## Próxima etapa

Vamos adicionar:

- botão para compartilhar telefone;
- coleta de e-mail e CPF;
- criação de PIX via Omega (`POST /api/v1/gateway/pix/receive`);
- gravação de `transactionId` + `identifier`;
- webhook `TRANSACTION_PAID`;
- confirmação automática no Telegram;
- remarketing/downsell;
- migração do armazenamento local para PostgreSQL/Supabase;
- painel administrativo completo.
