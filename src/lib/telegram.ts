import { askFreeAI } from "./ai";
import { courses, searchBooks } from "./data";

const SPAM_PATTERNS = [
  /t\.me\/joinchat/i,
  /crypto.*airdrop/i,
  /free\s*usdt/i,
  /whatsapp\.com\/chat/i,
  /earn\s*\$\d+/i,
];

export async function tgCall(method: string, payload: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, description: "TELEGRAM_BOT_TOKEN not set" };

  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function sendMessage(chatId: number | string, text: string, parseMode = "HTML") {
  return tgCall("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: parseMode,
    disable_web_page_preview: true,
  });
}

export function isSpamMessage(text: string): boolean {
  return SPAM_PATTERNS.some((re) => re.test(text));
}

export interface TelegramUpdate {
  message?: {
    message_id: number;
    chat: { id: number; type: string; title?: string };
    from?: { id: number; first_name?: string; username?: string };
    text?: string;
    new_chat_members?: Array<{ id: number; first_name?: string; is_bot?: boolean }>;
  };
}

export async function handleTelegramUpdate(update: TelegramUpdate) {
  const msg = update.message;
  if (!msg) return;

  const chatId = msg.chat.id;
  const isGroup = msg.chat.type === "group" || msg.chat.type === "supergroup";

  // 1. Limzo-style Welcome for new members in Groups
  if (isGroup && msg.new_chat_members?.length) {
    const names = msg.new_chat_members
      .filter((m) => !m.is_bot)
      .map((m) => m.first_name || "Saaxiib")
      .join(", ");
    if (names) {
      await sendMessage(
        chatId,
        `👋 Ku soo dhawoow <b>${names}</b>!\nGroup-kan waxaa ilaaliya <b>Somali Hub Bot</b> (Anti-Spam + AI + Buugaag).\nQor <code>/buug magaca</code> ama <code>/ai su'aal</code>.`
      );
    }
    return;
  }

  const text = (msg.text || "").trim();
  if (!text) return;

  // 2. Limzo-style Anti-Spam in Groups
  if (isGroup && isSpamMessage(text)) {
    await tgCall("deleteMessage", { chat_id: chatId, message_id: msg.message_id });
    await sendMessage(
      chatId,
      `🛡️ <b>Anti-Spam:</b> Farriin spam/link ah ayaa laga saaray group-ka.`
    );
    return;
  }

  // 3. Unified Commands
  if (text.startsWith("/start") || text.startsWith("/help")) {
    await sendMessage(
      chatId,
      `🇸🇴 <b>Ku soo dhawoow Somali Hub Bot!</b>\nHal bot oo mideeya <b>Baahiyebot</b>, <b>Baadhis Buug</b>, iyo <b>Group/Channel Manager</b>:\n\n` +
        `📚 <code>/buug &lt;magac&gt;</code> — Raadi buugaagta Soomaaliyeed\n` +
        `🎓 <code>/koorso</code> — Casharrada AI-ga (Somali AI Academy)\n` +
        `🤖 <code>/ai &lt;su'aal&gt;</code> — Weydii AI bilaash ah (Gemini/DeepSeek)\n` +
        `🛡️ <b>Group Mode:</b> Iigu dar group-kaaga admin ahaan si aan uga ilaaliyo spam-ka!`
    );
    return;
  }

  if (text.startsWith("/buug")) {
    const q = text.replace(/^\/buug(@\w+)?\s*/i, "").trim();
    const results = searchBooks(q, undefined, 8);
    if (!results.length) {
      await sendMessage(chatId, `📚 Buug lama helin: "<b>${q}</b>". Isku day eray kale.`);
      return;
    }
    const list = results
      .map((b, i) => `${i + 1}. <a href="${b.link}">${b.title}</a> <i>(${b.category})</i>`)
      .join("\n");
    await sendMessage(
      chatId,
      `📚 <b>Natiijada Baadhista${q ? ` ("${q}")` : ""}:</b>\n\n${list}`
    );
    return;
  }

  if (text.startsWith("/koorso")) {
    const list = courses
      .map((c) => `${c.emoji || "🎓"} <b>${c.name}</b> (${c.lessons.length} cashar)\n${c.description}`)
      .join("\n\n");
    await sendMessage(
      chatId,
      `🎓 <b>Somali AI Academy — Koorsooyinka Bilaashka ah:</b>\n\n${list}`
    );
    return;
  }

  if (text.startsWith("/ai")) {
    const q = text.replace(/^\/ai(@\w+)?\s*/i, "").trim();
    if (!q) {
      await sendMessage(chatId, `🤖 Qor su'aashaada, tusaale: <code>/ai Waa maxay Python?</code>`);
      return;
    }
    const { answer, provider } = await askFreeAI(q);
    await sendMessage(chatId, `🤖 <b>AI (${provider}):</b>\n\n${answer}`);
  }
}
