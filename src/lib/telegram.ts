import { askFreeAI } from "./ai";
import { courses, searchBooks } from "./data";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://somali-hub-bot.vercel.app";
const SUBSTACK_URL = "https://dhegeysobuug.substack.com";
const GITHUB_URL = "https://github.com/Faratoon";
const CONTACT = "@Mfaratoon";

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

export async function sendMessage(
  chatId: number | string,
  text: string,
  replyMarkup?: Record<string, unknown>
) {
  return tgCall("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  });
}

export function isSpamMessage(text: string): boolean {
  return SPAM_PATTERNS.some((re) => re.test(text));
}

const MAIN_MENU_KEYBOARD = {
  inline_keyboard: [
    [
      { text: "📚 Raadi Buugaag", callback_data: "menu_buug" },
      { text: "🎓 Casharrada AI", callback_data: "menu_koorso" },
    ],
    [
      { text: "🤖 Weydii AI Bilaash", callback_data: "menu_ai" },
      { text: "🛡️ Maamulka Groups", callback_data: "menu_groups" },
    ],
    [
      { text: "📢 Maamulka Channels", callback_data: "menu_channels" },
      { text: "🚀 Mashaariicda Faratoon", callback_data: "menu_projects" },
    ],
    [
      { text: "🌐 Fur Web Dashboard", url: APP_URL },
      { text: "🎧 Dhegeyso Buug (Substack)", url: SUBSTACK_URL },
    ],
    [
      { text: "❓ Caawin", callback_data: "menu_caawin" },
      { text: "📞 La Xiriir @Mfaratoon", url: "https://t.me/Mfaratoon" },
    ],
  ],
};

async function sendMenuResponse(chatId: number | string, key: string) {
  switch (key) {
    case "menu_start":
      return sendMessage(
        chatId,
        `🇸🇴 <b>Ku soo dhawoow Somali Hub Bot!</b>\n` +
          `Hal bot oo mideeya <b>Baadhis Buug</b>, <b>Baahiyebot (AI)</b>, iyo <b>Maamulka Groups &amp; Channels</b> (sida Limzo).\n\n` +
          `👇 <b>Dooro adeegga aad rabto:</b>\n\n` +
          `🎧 <b>Dhegeyso Buug:</b> <a href="${SUBSTACK_URL}">dhegeysobuug.substack.com</a>\n` +
          `📞 <b>Caawin &amp; Xiriir:</b> ${CONTACT}`,
        MAIN_MENU_KEYBOARD
      );

    case "menu_buug":
      return sendMessage(
        chatId,
        `📚 <b>Baadhis Buug — Maktabadda Soomaaliyeed</b>\n\n` +
          `Qor <code>/buug</code> oo raaci magaca buugga ama mowduuca, tusaale:\n` +
          `• <code>/buug nolosha</code>\n` +
          `• <code>/buug taariikh</code>\n` +
          `• <code>/buug dhiirigalin</code>\n\n` +
          `🎧 Sidoo kale dhegeyso buugaagta: <a href="${SUBSTACK_URL}">Dhegeyso Buug (Substack)</a>`,
        {
          inline_keyboard: [
            [{ text: "🌐 Ka Raadi Web Dashboard", url: APP_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_koorso": {
      const list = courses
        .map((c) => `${c.emoji || "🎓"} <b>${c.name}</b> (${c.lessons.length} cashar)\n${c.description}`)
        .join("\n\n");
      return sendMessage(
        chatId,
        `🎓 <b>Somali AI Academy — Koorsooyinka Bilaashka ah:</b>\n\n${list}`,
        {
          inline_keyboard: [
            [{ text: "🌐 Ka Daawo Web Dashboard", url: APP_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );
    }

    case "menu_ai":
      return sendMessage(
        chatId,
        `🤖 <b>Macallin AI Bilaash ah (Gemini / DeepSeek)</b>\n\n` +
          `Weydii su'aal kasta adigoo qoraya <code>/ai</code> kadibna su'aashaada:\n` +
          `• <code>/ai Waa maxay AI?</code>\n` +
          `• <code>/ai Ii sharax sida chatbot loo dhiso</code>\n` +
          `• <code>/ai Ii qor CV kooban</code>`,
        {
          inline_keyboard: [
            [{ text: "🌐 Ku Weydii Web Dashboard", url: APP_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_groups":
      return sendMessage(
        chatId,
        `🛡️ <b>Maamulka Groups-ka (Limzo Mode)</b>\n\n` +
          `Bot-kan wuxuu group-kaaga ka ilaaliyaa:\n` +
          `✅ <b>Anti-Spam:</b> Si otomaatig ah ayuu u tirtiraa links-ka khayaanada (crypto, scam, spam).\n` +
          `✅ <b>Welcome Message:</b> Wuxuu si qurux badan u soo dhaweeyaa xubnaha cusub.\n` +
          `✅ <b>Ardayda Group-ka:</b> Xubnuhu waxay group-ka dhexdiisa ka isticmaali karaan <code>/buug</code> iyo <code>/ai</code>.\n\n` +
          `📌 <b>Sida loo xidho (2 tillaabo):</b>\n` +
          `1. Bot-ka (<code>@baadhisbuugbot</code>) ku dar group-kaaga.\n` +
          `2. Ka dhig <b>Admin</b> (u fur <i>Delete Messages</i>).`,
        {
          inline_keyboard: [
            [{ text: "⚙️ Fur Group Manager Dashboard", url: APP_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_channels":
      return sendMessage(
        chatId,
        `📢 <b>Maamulka Channels-ka &amp; Auto-Posting</b>\n\n` +
          `Waxaad Web Dashboard-ka uga diri kartaa ogeysiisyo, casharro, iyo buugaag toos ugu dhaca Channel-kaaga ama Group-kaaga:\n\n` +
          `1. Bot-ka (<code>@baadhisbuugbot</code>) ku dar Channel-kaaga <b>Admin</b> ahaan (<i>Post Messages</i>).\n` +
          `2. Fur Web Dashboard-ka → Tab-ka <b>Groups &amp; Channels</b>.\n` +
          `3. Geli <code>@channel_username</code>, qor farriinta, riix <b>Dir Hadda</b>!`,
        {
          inline_keyboard: [
            [{ text: "📢 Fur Broadcast Dashboard", url: APP_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_projects":
      return sendMessage(
        chatId,
        `🚀 <b>Mashaariicda Open-Source ee Faratoon</b>\n\n` +
          `1. 🛡️ <b>Iga Tuur</b> — Xogtaada ka tirtir 722+ website (sida DeleteMe): https://iga-tuur.vercel.app\n` +
          `2. 🔤 <b>Abjad</b> — Baro Carabiga offline &amp; bilaash: https://faratoon.github.io/Abjad/\n` +
          `3. 🤖 <b>Baahiyebot</b> — Casharrada AI: https://t.me/Baahiyebot\n` +
          `4. 🎧 <b>Dhegeyso Buug</b> — Substack Newsletter: ${SUBSTACK_URL}\n` +
          `5. 💻 <b>GitHub (Dhammaan):</b> ${GITHUB_URL}`,
        {
          inline_keyboard: [
            [
              { text: "💻 GitHub", url: GITHUB_URL },
              { text: "🎧 Substack", url: SUBSTACK_URL },
            ],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_substack":
      return sendMessage(
        chatId,
        `🎧 <b>Dhegeyso Buug — Substack Newsletter &amp; Audio</b>\n\n` +
          `Ku xidhnow maqaallo, buugaag la akhriyey, iyo aqoon af-Soomaali ah:\n` +
          `👉 ${SUBSTACK_URL}\n\n` +
          `Subscribe garee si aadan u seegin cashar ama buug cusub!`,
        {
          inline_keyboard: [
            [{ text: "🎧 Fur Dhegeyso Buug", url: SUBSTACK_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_caawin":
      return sendMessage(
        chatId,
        `❓ <b>Caawin — Dhammaan Commands-ka Bot-ka</b>\n\n` +
          `• <code>/start</code> — Menu-ga weyn\n` +
          `• <code>/buug &lt;magac&gt;</code> — Raadi buugaagta Soomaaliyeed\n` +
          `• <code>/koorso</code> — Casharrada AI-ga (Somali AI Academy)\n` +
          `• <code>/ai &lt;su'aal&gt;</code> — Weydii AI bilaash ah\n` +
          `• <code>/groups</code> — Maamulka Groups &amp; Anti-Spam\n` +
          `• <code>/channels</code> — Maamulka Channels &amp; Broadcast\n` +
          `• <code>/antispam</code> — Sida Anti-Spam u shaqeeyo\n` +
          `• <code>/dashboard</code> — Fur Web Dashboard\n` +
          `• <code>/projects</code> — Mashaariicda Open-Source\n` +
          `• <code>/substack</code> — Dhegeyso Buug (Substack)\n` +
          `• <code>/xiriir</code> — La xiriir ${CONTACT}\n\n` +
          `📞 <b>Wixii caawin ama talo ah la xiriir:</b> ${CONTACT}`,
        {
          inline_keyboard: [
            [{ text: "📞 La Xiriir @Mfaratoon", url: "https://t.me/Mfaratoon" }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "menu_xiriir":
      return sendMessage(
        chatId,
        `📞 <b>La Xiriir &amp; Taageero</b>\n\n` +
          `Haddii aad qabto su'aal, talo, wada-shaqeyn, ama caawin ku saabsan bots-ka iyo mashaariicda open-source:\n\n` +
          `👤 <b>Telegram:</b> ${CONTACT}\n` +
          `🎧 <b>Substack:</b> ${SUBSTACK_URL}\n` +
          `💻 <b>GitHub:</b> ${GITHUB_URL}\n` +
          `🌐 <b>Web Dashboard:</b> ${APP_URL}`,
        {
          inline_keyboard: [
            [{ text: "💬 Farriin u dir @Mfaratoon", url: "https://t.me/Mfaratoon" }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );
  }
}

export interface TelegramUpdate {
  callback_query?: {
    id: string;
    data?: string;
    message?: { chat: { id: number } };
  };
  message?: {
    message_id: number;
    chat: { id: number; type: string; title?: string };
    from?: { id: number; first_name?: string; username?: string };
    text?: string;
    new_chat_members?: Array<{ id: number; first_name?: string; is_bot?: boolean }>;
  };
}

export async function handleTelegramUpdate(update: TelegramUpdate) {
  // Handle inline button clicks
  if (update.callback_query) {
    const cq = update.callback_query;
    await tgCall("answerCallbackQuery", { callback_query_id: cq.id });
    if (cq.message?.chat.id && cq.data) {
      await sendMenuResponse(cq.message.chat.id, cq.data);
    }
    return;
  }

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

  const cmd = text.split(/\s+/)[0].toLowerCase().replace(/@\w+$/, "");

  // 3. Unified Commands (12+ commands)
  if (cmd === "/start" || cmd === "/menu") {
    await sendMenuResponse(chatId, "menu_start");
    return;
  }
  if (cmd === "/caawin" || cmd === "/help") {
    await sendMenuResponse(chatId, "menu_caawin");
    return;
  }
  if (cmd === "/groups" || cmd === "/antispam") {
    await sendMenuResponse(chatId, "menu_groups");
    return;
  }
  if (cmd === "/channels") {
    await sendMenuResponse(chatId, "menu_channels");
    return;
  }
  if (cmd === "/dashboard") {
    await sendMessage(chatId, `🌐 <b>Somali Hub Web Dashboard:</b>\n${APP_URL}`, {
      inline_keyboard: [[{ text: "🌐 Fur Dashboard Hadda", url: APP_URL }]],
    });
    return;
  }
  if (cmd === "/projects" || cmd === "/links") {
    await sendMenuResponse(chatId, "menu_projects");
    return;
  }
  if (cmd === "/substack") {
    await sendMenuResponse(chatId, "menu_substack");
    return;
  }
  if (cmd === "/xiriir" || cmd === "/contact") {
    await sendMenuResponse(chatId, "menu_xiriir");
    return;
  }
  if (cmd === "/koorso") {
    await sendMenuResponse(chatId, "menu_koorso");
    return;
  }

  if (cmd === "/buug") {
    const q = text.replace(/^\/buug(@\w+)?\s*/i, "").trim();
    if (!q) {
      await sendMenuResponse(chatId, "menu_buug");
      return;
    }
    const results = searchBooks(q, undefined, 8);
    if (!results.length) {
      await sendMessage(
        chatId,
        `📚 Buug lama helin: "<b>${q}</b>". Isku day eray kale ama la xiriir ${CONTACT}.`
      );
      return;
    }
    const list = results
      .map((b, i) => `${i + 1}. <a href="${b.link}">${b.title}</a> <i>(${b.category})</i>`)
      .join("\n");
    await sendMessage(
      chatId,
      `📚 <b>Natiijada Baadhista ("${q}"):</b>\n\n${list}\n\n🎧 <a href="${SUBSTACK_URL}">Dhegeyso Buug (Substack)</a>`
    );
    return;
  }

  if (cmd === "/ai") {
    const q = text.replace(/^\/ai(@\w+)?\s*/i, "").trim();
    if (!q) {
      await sendMenuResponse(chatId, "menu_ai");
      return;
    }
    const { answer, provider } = await askFreeAI(q);
    await sendMessage(chatId, `🤖 <b>AI (${provider}):</b>\n\n${answer}`);
  }
}
