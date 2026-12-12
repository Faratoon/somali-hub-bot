import { askFreeAI, generateWeeklyLesson } from "./ai";
import { courses, searchBooks } from "./data";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://somali-hub-bot.vercel.app";
const SUBSTACK_URL = "https://dhegeysobuug.substack.com";
const GITHUB_URL = "https://github.com/Faratoon";
const CONTACT = "@Mfaratoon";
const BOT_USERNAME = "baadhisbuugbot";
const ADD_GROUP_URL = `https://t.me/${BOT_USERNAME}?startgroup=true&admin=delete_messages+restrict_members+pin_messages`;
const ADD_CHANNEL_URL = `https://t.me/${BOT_USERNAME}?startchannel=true&admin=post_messages+edit_messages+delete_messages`;
const MAX_FREE_QUESTIONS = 10;

// In-memory per-instance counter (tracks up to 10 free AI questions per user)
const userQuestionCounts = new Map<number, number>();

const SPAM_PATTERNS = [
  /t\.me\/joinchat/i,
  /crypto.*airdrop/i,
  /free\s*usdt/i,
  /whatsapp\.com\/chat/i,
  /earn\s*\$\d+/i,
];

function getAdminIds(): number[] {
  const raw = process.env.ADMIN_TELEGRAM_IDS || "381993621,7676038696";
  return raw
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n));
}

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
      { text: "➕ Ku Dar Group (Admin)", url: ADD_GROUP_URL },
      { text: "➕ Ku Dar Channel (Admin)", url: ADD_CHANNEL_URL },
    ],
    [
      { text: "📚 Raadi Buugaag", callback_data: "menu_buug" },
      { text: "🎓 Casharrada AI", callback_data: "menu_koorso" },
    ],
    [
      { text: "🤖 Weydii AI (10 Bilaash)", callback_data: "menu_ai" },
      { text: "⚙️ Admin Menu (Groups & Channels)", callback_data: "menu_admin" },
    ],
    [
      { text: "🛡️ Maamulka Groups", callback_data: "menu_groups" },
      { text: "📢 Maamulka Channels", callback_data: "menu_channels" },
    ],
    [
      { text: "🌐 Fur Web Dashboard", url: APP_URL },
      { text: "🎧 Dhegeyso Buug", url: SUBSTACK_URL },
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
          `💬 <b>Toos iila hadal:</b> Qor su'aal kasta (ilaa 10 su'aalood oo bilaash ah) AI-ga ayaa kuu jawaabaya!\n` +
          `🎧 <b>Dhegeyso Buug:</b> <a href="${SUBSTACK_URL}">dhegeysobuug.substack.com</a>\n` +
          `📞 <b>Caawin:</b> ${CONTACT}`,
        MAIN_MENU_KEYBOARD
      );

    case "menu_admin":
      return sendMessage(
        chatId,
        `⚙️ <b>Admin Menu — Maamulka Channels &amp; Groups (Limzo Mode)</b>\n\n` +
          `Dooro qaybta aad maamulayso hoos:`,
        {
          inline_keyboard: [
            [
              { text: "➕ Ku Dar Group (Admin)", url: ADD_GROUP_URL },
              { text: "➕ Ku Dar Channel (Admin)", url: ADD_CHANNEL_URL },
            ],
            [
              { text: "🛡️ Maamulka Groups", callback_data: "menu_groups" },
              { text: "📢 Maamulka Channels", callback_data: "menu_channels" },
            ],
            [
              { text: "📅 Cashar Todobaadle (English AI)", callback_data: "run_weekly_english" },
            ],
            [{ text: "🌐 Fur Admin Dashboard (Web)", url: APP_URL }],
            [{ text: "🔙 Menu-ga Weyn", callback_data: "menu_start" }],
          ],
        }
      );

    case "run_weekly_english": {
      const { lesson, provider } = await generateWeeklyLesson("English for Somali Beginners", 1);
      return sendMessage(
        chatId,
        `📅 <b>Casharka Todobaadka (AI Bare — ${provider}):</b>\n\n${lesson}\n\n` +
          `<i>💡 Si aad Channel-kaaga ugu dirto, fur Web Dashboard → Groups &amp; Channels → AI Bare Todobaadle.</i>`,
        {
          inline_keyboard: [
            [{ text: "📢 U Dir Channel (Web Dashboard)", url: APP_URL }],
            [{ text: "🔙 Admin Menu", callback_data: "menu_admin" }],
          ],
        }
      );
    }

    case "menu_buug":
      return sendMessage(
        chatId,
        `📚 <b>Baadhis Buug — Maktabadda Soomaaliyeed</b>\n\n` +
          `Qor <code>/buug</code> oo raaci magaca buugga:\n` +
          `• <code>/buug nolosha</code>\n` +
          `• <code>/buug taariikh</code>\n` +
          `• <code>/buug dhiirigalin</code>\n\n` +
          `🎧 Dhegeyso buugaagta: <a href="${SUBSTACK_URL}">Dhegeyso Buug</a>`,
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
        `🤖 <b>Macallin AI Bilaash ah (10 Su'aalood)</b>\n\n` +
          `Si toos ah iigu soo qor su'aashaada (command looma baahna!), ama qor <code>/ai su'aal</code>.\n` +
          `Tusaale:\n• <i>Waa maxay AI?</i>\n• <i>Ii bar 5 eray oo English ah</i>`,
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
          `✅ <b>Anti-Spam:</b> Tirtirista links-ka khayaanada (crypto/scam/spam).\n` +
          `✅ <b>Welcome Message:</b> Soo dhaweynta xubnaha cusub.\n` +
          `✅ <b>Admin Commands (Group dhexdiisa):</b>\n` +
          `• <code>/warn</code> (reply u samee qofka)\n` +
          `• <code>/ban</code> (ka saar qofka group-ka)\n\n` +
          `📌 <b>Ku dar bot-ka (<code>@baadhisbuugbot</code>) group-kaaga Admin ahaan!</b>`,
        {
          inline_keyboard: [
            [{ text: "⚙️ Fur Group Manager (Web)", url: APP_URL }],
            [{ text: "🔙 Admin Menu", callback_data: "menu_admin" }],
          ],
        }
      );

    case "menu_channels":
      return sendMessage(
        chatId,
        `📢 <b>Maamulka Channels-ka &amp; Auto-Posting</b>\n\n` +
          `✅ <b>Broadcast:</b> U dir qoraal toos ah Channel-kaaga.\n` +
          `✅ <b>AI Bare Todobaadle:</b> Todobaad kasta cashar English/AI ah oo otomaatig ah.\n\n` +
          `📌 <b>Sida loo xidho:</b>\n` +
          `1. Bot-ka (<code>@baadhisbuugbot</code>) ku dar Channel-kaaga <b>Admin</b> (<i>Post Messages</i>).\n` +
          `2. Fur Web Dashboard → <b>Groups &amp; Channels</b>.`,
        {
          inline_keyboard: [
            [{ text: "📅 Tijaabi Cashar English AI", callback_data: "run_weekly_english" }],
            [{ text: "📢 Fur Channel Dashboard (Web)", url: APP_URL }],
            [{ text: "🔙 Admin Menu", callback_data: "menu_admin" }],
          ],
        }
      );

    case "menu_projects":
      return sendMessage(
        chatId,
        `🚀 <b>Mashaariicda Open-Source ee Faratoon</b>\n\n` +
          `1. 🛡️ <b>Iga Tuur</b> — Xogtaada ka tirtir 722+ website: https://iga-tuur.vercel.app\n` +
          `2. 🔤 <b>Abjad</b> — Baro Carabiga offline: https://faratoon.github.io/Abjad/\n` +
          `3. 🤖 <b>Baahiyebot</b> — Casharrada AI: https://t.me/Baahiyebot\n` +
          `4. 🎧 <b>Dhegeyso Buug:</b> ${SUBSTACK_URL}\n` +
          `5. 💻 <b>GitHub:</b> ${GITHUB_URL}`,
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
        `🎧 <b>Dhegeyso Buug — Substack</b>\n\n` +
          `Buugaag la akhriyey, maqaallo, iyo aqoon af-Soomaali ah:\n👉 ${SUBSTACK_URL}`,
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
        `❓ <b>Caawin — Dhammaan Commands-ka</b>\n\n` +
          `• <code>/start</code> — Menu-ga weyn\n` +
          `• <code>/admin</code> — Admin Menu (Groups &amp; Channels)\n` +
          `• <code>/buug &lt;magac&gt;</code> — Raadi buugaag\n` +
          `• <code>/koorso</code> — Casharrada AI-ga\n` +
          `• <code>/ai &lt;su'aal&gt;</code> — Weydii AI (ama toos u qor)\n` +
          `• <code>/groups</code> — Maamulka Groups &amp; Anti-Spam\n` +
          `• <code>/channels</code> — Maamulka Channels &amp; Auto-Posting\n` +
          `• <code>/dashboard</code> — Fur Web Dashboard\n` +
          `• <code>/projects</code> — Mashaariicda Faratoon\n` +
          `• <code>/substack</code> — Dhegeyso Buug\n` +
          `• <code>/xiriir</code> — La xiriir ${CONTACT}`,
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
    reply_to_message?: { from?: { id: number; first_name?: string } };
    text?: string;
    new_chat_members?: Array<{ id: number; first_name?: string; is_bot?: boolean }>;
  };
}

export async function handleTelegramUpdate(update: TelegramUpdate) {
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
  const userId = msg.from?.id || 0;
  const isGroup = msg.chat.type === "group" || msg.chat.type === "supergroup";
  const isAdmin = getAdminIds().includes(userId);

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
    await sendMessage(chatId, `🛡️ <b>Anti-Spam:</b> Farriin spam/link ah ayaa laga saaray group-ka.`);
    return;
  }

  // 3. Group Moderation Commands (/warn, /ban)
  const cmd = text.split(/\s+/)[0].toLowerCase().replace(/@\w+$/, "");
  if (isGroup && isAdmin && msg.reply_to_message?.from?.id) {
    const targetId = msg.reply_to_message.from.id;
    const targetName = msg.reply_to_message.from.first_name || "Xubin";
    if (cmd === "/warn") {
      await sendMessage(chatId, `⚠️ <b>Digniin:</b> ${targetName}, fadlan raac shuruucda group-ka!`);
      return;
    }
    if (cmd === "/ban") {
      await tgCall("banChatMember", { chat_id: chatId, user_id: targetId });
      await sendMessage(chatId, `🚫 <b>${targetName}</b> waa laga saaray group-ka.`);
      return;
    }
  }

  // 4. Unified Commands
  if (cmd === "/start" || cmd === "/menu") return void (await sendMenuResponse(chatId, "menu_start"));
  if (cmd === "/admin") return void (await sendMenuResponse(chatId, "menu_admin"));
  if (cmd === "/addgroup") {
    await sendMessage(
      chatId,
      `➕ <b>Ku dar bot-ka Group-kaaga Admin ahaan</b> (Anti-Spam + Welcome + /buug + /ai):`,
      { inline_keyboard: [[{ text: "➕ Ku Dar Group Hadda", url: ADD_GROUP_URL }]] }
    );
    return;
  }
  if (cmd === "/addchannel") {
    await sendMessage(
      chatId,
      `➕ <b>Ku dar bot-ka Channel-kaaga Admin ahaan</b> (Broadcast + Cashar Todobaadle):`,
      { inline_keyboard: [[{ text: "➕ Ku Dar Channel Hadda", url: ADD_CHANNEL_URL }]] }
    );
    return;
  }
  if (cmd === "/caawin" || cmd === "/help") return void (await sendMenuResponse(chatId, "menu_caawin"));
  if (cmd === "/groups" || cmd === "/antispam") return void (await sendMenuResponse(chatId, "menu_groups"));
  if (cmd === "/channels") return void (await sendMenuResponse(chatId, "menu_channels"));
  if (cmd === "/projects" || cmd === "/links") return void (await sendMenuResponse(chatId, "menu_projects"));
  if (cmd === "/substack") return void (await sendMenuResponse(chatId, "menu_substack"));
  if (cmd === "/xiriir" || cmd === "/contact") return void (await sendMenuResponse(chatId, "menu_xiriir"));
  if (cmd === "/koorso") return void (await sendMenuResponse(chatId, "menu_koorso"));
  if (cmd === "/dashboard") {
    await sendMessage(chatId, `🌐 <b>Somali Hub Web Dashboard:</b>\n${APP_URL}`, {
      inline_keyboard: [[{ text: "🌐 Fur Dashboard Hadda", url: APP_URL }]],
    });
    return;
  }

  if (cmd === "/buug") {
    const q = text.replace(/^\/buug(@\w+)?\s*/i, "").trim();
    if (!q) return void (await sendMenuResponse(chatId, "menu_buug"));
    const results = searchBooks(q, undefined, 8);
    if (!results.length) {
      await sendMessage(chatId, `📚 Buug lama helin: "<b>${q}</b>". Isku day eray kale ama la xiriir ${CONTACT}.`);
      return;
    }
    const list = results
      .map((b, i) => `${i + 1}. <a href="${b.link}">${b.title}</a> <i>(${b.category})</i>`)
      .join("\n");
    await sendMessage(chatId, `📚 <b>Natiijada Baadhista ("${q}"):</b>\n\n${list}\n\n🎧 <a href="${SUBSTACK_URL}">Dhegeyso Buug</a>`);
    return;
  }

  // 5. /ai command OR Normal Private Chat (up to 10 free questions per user!)
  const isAiCmd = cmd === "/ai";
  const isNormalDm = !isGroup && !text.startsWith("/");

  if (isAiCmd || isNormalDm) {
    const q = isAiCmd ? text.replace(/^\/ai(@\w+)?\s*/i, "").trim() : text;
    if (!q) return void (await sendMenuResponse(chatId, "menu_ai"));

    const used = userQuestionCounts.get(userId) || 0;
    if (!isAdmin && used >= MAX_FREE_QUESTIONS) {
      await sendMessage(
        chatId,
        `⏳ Waxaad dhammaysatay <b>${MAX_FREE_QUESTIONS}/${MAX_FREE_QUESTIONS}</b> su'aalood ee bilaashka ah.\n` +
          `🎧 Booqo <a href="${SUBSTACK_URL}">Dhegeyso Buug</a> ama la xiriir ${CONTACT} si laguu kordhiyo.`
      );
      return;
    }

    userQuestionCounts.set(userId, used + 1);
    const { answer, provider } = await askFreeAI(q);
    await sendMessage(
      chatId,
      `🤖 <b>AI (${provider})</b> <i>[${used + 1}/${MAX_FREE_QUESTIONS}]</i>:\n\n${answer}`
    );
  }
}
