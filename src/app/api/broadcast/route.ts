import { NextRequest, NextResponse } from "next/server";
import { sendMessage, tgCall } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "broadcast" | "setWebhook";
      chatId?: string;
      message?: string;
      webhookUrl?: string;
      secret?: string;
    };

    const expectedSecret = process.env.ADMIN_SECRET || "somali-hub-admin";
    if (body.secret !== expectedSecret) {
      return NextResponse.json({ ok: false, error: "Admin secret waa khalad" }, { status: 401 });
    }

    if (body.action === "setWebhook" && body.webhookUrl) {
      const res = await tgCall("setWebhook", { url: body.webhookUrl });
      return NextResponse.json(res);
    }

    if (!body.chatId?.trim() || !body.message?.trim()) {
      return NextResponse.json({ ok: false, error: "Geli Channel/Group ID iyo farriinta" }, { status: 400 });
    }

    const res = await sendMessage(body.chatId.trim(), body.message.trim());
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ ok: false, error: "Khalad ayaa dhacay" }, { status: 500 });
  }
}
