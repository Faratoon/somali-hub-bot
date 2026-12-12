const SYSTEM_PROMPT = `Waxaad tahay macallin AI ah oo af-Soomaali ku hadla (Somali Hub AI — Baahiyebot + Baadhis).
U jawaab ardayda si kooban, cad, oo dhiirrigelin leh. Haddii ay af-Soomaali ku weydiiyaan, af-Soomaali ugu jawaab. Haddii ay Ingiriis ku weydiiyaan, Ingiriis ugu jawaab.`;

export async function askFreeAI(question: string): Promise<{ answer: string; provider: string }> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: "user", parts: [{ text: question }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { answer: text, provider: "Gemini Free" };
      }
    } catch {
      // fall through to DeepSeek
    }
  }

  const deepseekKey = process.env.DEEPSEEK_API_KEY;
  if (deepseekKey) {
    try {
      const res = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${deepseekKey}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: question },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return { answer: text, provider: "DeepSeek" };
      }
    } catch {
      // fall through
    }
  }

  return {
    answer:
      "⚠️ AI API key weli lama gelin (.env). Ku dar `GEMINI_API_KEY` (bilaash: aistudio.google.com/apikey) ama `DEEPSEEK_API_KEY` gudaha Vercel Environment Variables si AI-gu toos ugu shaqeeyo.",
    provider: "Not Configured",
  };
}
