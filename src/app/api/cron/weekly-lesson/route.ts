import { NextRequest, NextResponse } from "next/server";
import { generateWeeklyLesson } from "@/lib/ai";
import { sendMessage } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      chatId?: string;
      subject?: string;
      weekNumber?: number;
      secret?: string;
    };

    const expectedSecret = process.env.ADMIN_SECRET || "somali-hub-admin";
    if (body.secret !== expectedSecret) {
      return NextResponse.json({ ok: false, error: "Admin secret waa khalad" }, { status: 401 });
    }

    const subject = body.subject?.trim() || "English for Somali Beginners";
    const weekNumber = Number(body.weekNumber || 1);
    const { lesson, provider } = await generateWeeklyLesson(subject, weekNumber);

    if (body.chatId?.trim()) {
      const sent = await sendMessage(
        body.chatId.trim(),
        `📅 <b>Casharka Todobaadka #${weekNumber} — ${subject}</b>\n\n${lesson}\n\n🎧 Dhegeyso Buug: https://dhegeysobuug.substack.com`
      );
      return NextResponse.json({ ok: sent.ok, lesson, provider, telegram: sent });
    }

    return NextResponse.json({ ok: true, lesson, provider });
  } catch {
    return NextResponse.json({ ok: false, error: "Khalad ayaa dhacay" }, { status: 500 });
  }
}

// Vercel Cron GET handler (runs automatically every Friday at 15:00 UTC if WEEKLY_CHANNEL_ID is set)
export async function GET() {
  const channelId = process.env.WEEKLY_CHANNEL_ID;
  if (!channelId) {
    return NextResponse.json({
      ok: true,
      message: "Set WEEKLY_CHANNEL_ID in Vercel env to enable automatic weekly posting.",
    });
  }
  const week = Math.ceil((Date.now() / (1000 * 60 * 60 * 24 * 7)) % 52);
  const { lesson, provider } = await generateWeeklyLesson("English & AI Weekly Class", week);
  const sent = await sendMessage(
    channelId,
    `📅 <b>Casharka Todobaadka #${week}</b>\n\n${lesson}\n\n🎧 https://dhegeysobuug.substack.com`
  );
  return NextResponse.json({ ok: sent.ok, provider });
}
