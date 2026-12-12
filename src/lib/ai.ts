const SYSTEM_PROMPT = `Waxaad tahay macallin AI ah oo af-Soomaali ku hadla (Somali Hub AI — Baahiyebot + Baadhis).
U jawaab ardayda si kooban, cad, oo dhiirrigelin leh. Haddii ay af-Soomaali ku weydiiyaan, af-Soomaali ugu jawaab. Haddii ay Ingiriis ku weydiiyaan, Ingiriis ugu jawaab.`;

export async function askFreeAI(
  question: string,
  customSystem?: string
): Promise<{ answer: string; provider: string }> {
  const sys = customSystem || SYSTEM_PROMPT;
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    for (const model of ["gemini-flash-latest", "gemini-2.5-flash", "gemma-4-26b-a4b-it"]) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: sys }] },
              contents: [{ role: "user", parts: [{ text: question }] }],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return { answer: text, provider: `Gemini Free (${model})` };
        }
      } catch {
        // try next model
      }
    }
  }

  const deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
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
            { role: "system", content: sys },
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
      "⚠️ AI API key sax ah lama helin. Fadlan ka qaado Google AI Studio key (wuxuu ku bilowdaa `AIza...`) bogga https://aistudio.google.com/apikey ama `DEEPSEEK_API_KEY`, kadibna ku dar Vercel.",
    provider: "Not Configured",
  };
}

export async function generateWeeklyLesson(
  subject = "English for Beginners",
  weekNumber = 1
): Promise<{ lesson: string; provider: string }> {
  const prompt = `Diyaari cashar todobaadle ah (Week ${weekNumber}) oo ku saabsan: "${subject}".
U qor ardayda Soomaaliyeed si fudud oo Telegram Channel loogu soo dhigi karo:
1. Cinwaan soo jiidasho leh (oo emoji leh)
2. 5 eray ama qodob oo muhiim ah (Ingiriis + macnaha Af-Soomaali)
3. 2 tusaale oo wada-hadal ah
4. 1 laylis yar (quiz) oo ardaydu comment-ka kaga jawaabaan.
Ha ka badin 180 eray.`;

  const res = await askFreeAI(
    prompt,
    "Waxaad tahay Bare AI ah oo todobaad kasta cashar tayo leh u diyaariya ardayda Soomaaliyeed ee Telegram."
  );
  return { lesson: res.answer, provider: res.provider };
}
