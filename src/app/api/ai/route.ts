import { NextRequest, NextResponse } from "next/server";
import { askFreeAI } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { question } = (await req.json()) as { question?: string };
    if (!question?.trim()) {
      return NextResponse.json({ error: "Su'aal qor fadlan" }, { status: 400 });
    }
    const result = await askFreeAI(question.trim());
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Khalad ayaa dhacay" }, { status: 500 });
  }
}
