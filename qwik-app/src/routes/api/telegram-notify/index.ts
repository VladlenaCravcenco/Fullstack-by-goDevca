import type { RequestHandler } from '@builder.io/qwik-city';

// Field names of the forms and how they are called in the message.
const LABELS: Record<string, string> = {
  name: 'Имя',
  email: 'Email',
  contact: 'Телефон / мессенджер',
  site_type: 'Что нужно',
  services: 'Услуги',
  budget: 'Бюджет',
  deadline: 'Сроки',
  project_description: 'О проекте',
  idea: 'Идея',
  goal: 'Цель',
  cta: 'Действие на сайте',
  audience: 'Клиенты',
  usp: 'Почему выбирают их',
  style: 'Стиль',
  materials: 'Что уже есть',
  references: 'Нравится',
  anti_references: 'Не нравится',
  comment: 'Комментарий',
  locale: 'Язык сайта',
};
const FIELD_LIMIT = 3000;
const MESSAGE_LIMIT = 4000; // Telegram accepts up to 4096 characters.

export const onPost: RequestHandler = async ({ request, json, env }) => {
  try {
    const fd = await request.formData();

    // honeypot: если заполнено скрытое поле — тихо выходим
    if (String(fd.get('_gotcha') || '')) {
      json(200, { ok: true, skipped: 'honeypot' });
      return;
    }

    const BOT = env.get('TELEGRAM_BOT_TOKEN');
    const CHAT = env.get('TELEGRAM_CHAT_ID');

    if (!BOT || !CHAT) {
      json(200, { ok: false, reason: 'missing_env' });
      return;
    }
    if (!String(fd.get('email') || '').trim()) {
      json(200, { ok: false, reason: 'email_required' });
      return;
    }

    const lines = Object.entries(LABELS).flatMap(([field, label]) => {
      const value = fd.getAll(field).map(String).join(', ').trim().slice(0, FIELD_LIMIT);
      return value ? [`• ${label}: ${value}`] : [];
    });

    // A long brief goes out as several messages.
    const messages = ['🆕 Новый бриф'];
    for (const line of lines) {
      const last = messages.length - 1;
      if (messages[last].length + line.length + 1 > MESSAGE_LIMIT) messages.push(line);
      else messages[last] += `\n${line}`;
    }

    for (const text of messages) {
      const resp = await fetch(`https://api.telegram.org/bot${BOT}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: CHAT, text, link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(10000),
      });
      const tg = await resp.json();
      if (!tg?.ok) {
        console.error('telegram-notify refused:', tg?.error_code, tg?.description);
        json(200, { ok: false, reason: 'telegram' });
        return;
      }
    }
    json(200, { ok: true });
  } catch (err) {
    // Only the kind of error: its text may contain the address with the bot key.
    console.error('telegram-notify failed:', err instanceof Error ? err.name : 'unknown');
    json(200, { ok: false, reason: 'exception' });
  }
};
