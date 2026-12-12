import { NextRequest, NextResponse } from "next/server";
import { handleTelegramUpdate, TelegramUpdate } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const update = (await req.json()) as TelegramUpdate;
    await handleTelegramUpdate(update);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Telegram webhook error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({
    status: "Somali Hub Bot Webhook Active",
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  });
}
