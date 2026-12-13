"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Circle,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Printer,
  Send,
  Sparkles,
} from "lucide-react";

export interface Lesson {
  number: number;
  title: string;
  link: string;
  description: string;
}

export interface Course {
  id: number;
  name: string;
  emoji: string;
  description: string;
  lessons: Lesson[];
}

const QUIZ_QUESTIONS = [
  {
    q: "1. Waa maxay macnaha Open-Source software?",
    options: [
      "Software lacag badan lagu iibsado",
      "Software code-kiisa qof walba arki karo, isticmaali karo, oo hagaajin karo",
      "Software kaliya shirkadaha waaweyn isticmaalaan",
    ],
    answer: 1,
  },
  {
    q: "2. Waa maxay shaqada Prompt Engineering ee AI-ga?",
    options: [
      "Qorista tilmaamo cad oo AI-ga ka caawiya inuu jawaab sax ah bixiyo",
      "Dhisidda kombiyuutar cusub",
      "Tirtirista xogta internetka",
    ],
    answer: 0,
  },
  {
    q: "3. Telegram Webhook maxaa loo isticmaalaa?",
    options: [
      "In sawirro lagu sameeyo",
      "In Telegram toos farriimaha ugu diro server-ka (sida Vercel) 24/7",
      "In Wi-Fi la xiro",
    ],
    answer: 1,
  },
  {
    q: "4. Midkee ka mid ah adeegyada Faratoon ayaa xogtaada ka tirtira 722+ website?",
    options: ["Abjad", "Iga Tuur", "Safaynta Computer"],
    answer: 1,
  },
];

export default function AcademySection({
  courses,
  studentName,
}: {
  courses: Course[];
  studentName: string;
}) {
  const [activeCourse, setActiveCourse] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [subTab, setSubTab] = useState<"lessons" | "quiz" | "certificate">("lessons");

  // AI Tutor
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiProvider, setAiProvider] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Quiz
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Certificate
  const [certName, setCertName] = useState(studentName || "Ardayga Somali AI Academy");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("somali_hub_completed");
      if (saved) setCompleted(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (studentName) setCertName(studentName);
  }, [studentName]);

  function toggleLesson(courseId: number, lessonNum: number) {
    const key = `${courseId}-${lessonNum}`;
    const next = { ...completed, [key]: !completed[key] };
    setCompleted(next);
    try {
      localStorage.setItem("somali_hub_completed", JSON.stringify(next));
    } catch {}
  }

  const current = courses[activeCourse];
  const currentDone = current
    ? current.lessons.filter((l) => completed[`${current.id}-${l.number}`]).length
    : 0;
  const progressPct = current?.lessons.length
    ? Math.round((currentDone / current.lessons.length) * 100)
    : 0;

  const totalDoneAll = Object.values(completed).filter(Boolean).length;
  const quizScore = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0),
    0
  );

  async function handleAskAI(e: React.FormEvent) {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiAnswer("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: aiQuestion }),
      });
      const data = await res.json();
      setAiAnswer(data.answer || data.error || "Jawaab lama helin");
      setAiProvider(data.provider || "");
    } catch {
      setAiAnswer("Khalad ayaa dhacay isku xirka AI-ga.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Academia Header Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Somali AI Academy</h2>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              {totalDoneAll * 25} XP
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Calaamadee casharrada aad dhammaysay, gal imtixaanka, oo qaado Shahaadadaada bilaashka ah!
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl bg-slate-950/80 p-1 ring-1 ring-white/10">
          {[
            { id: "lessons", label: "📚 Casharro" },
            { id: "quiz", label: "📝 Imtixaan (Quiz)" },
            { id: "certificate", label: "🎓 Shahaado" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as "lessons" | "quiz" | "certificate")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                subTab === t.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left: Free AI Tutor */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Macallin AI Bilaash ah</h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Weydii su&apos;aal kasta (Gemini Free). Telegram: <code>/ai su&apos;aal</code>
          </p>

          <form onSubmit={handleAskAI} className="mt-4 space-y-3">
            <textarea
              rows={3}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Tusaale: Ii sharax sida chatbot loo dhiso..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> {aiLoading ? "Fikiraya..." : "Weydii AI"}
            </button>
          </form>

          {aiAnswer && (
            <div className="mt-4 whitespace-pre-wrap rounded-xl border border-white/10 bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
              {aiProvider && (
                <div className="mb-2 text-[11px] font-semibold text-cyan-400">
                  Provider: {aiProvider}
                </div>
              )}
              {aiAnswer}
            </div>
          )}
        </div>

        {/* Right: Lessons / Quiz / Certificate */}
        <div className="space-y-4 lg:col-span-3">
          {subTab === "lessons" && (
            <>
              <div className="flex flex-wrap gap-2">
                {courses.map((c, idx) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveCourse(idx)}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      activeCourse === idx
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-900 text-slate-400 ring-1 ring-white/10 hover:text-white"
                    }`}
                  >
                    {c.name} ({c.lessons.length})
                  </button>
                ))}
              </div>

              {current && (
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{current.name}</h3>
                    <span className="text-xs font-bold text-emerald-400">
                      {currentDone}/{current.lessons.length} ({progressPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{current.description}</p>

                  <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto pr-1">
                    {current.lessons.map((l) => {
                      const done = Boolean(completed[`${current.id}-${l.number}`]);
                      return (
                        <div
                          key={l.number}
                          className={`flex items-start justify-between gap-3 rounded-xl border p-3 transition ${
                            done
                              ? "border-emerald-500/30 bg-emerald-950/20"
                              : "border-white/5 bg-slate-950/70 hover:border-indigo-500/40"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleLesson(current.id, l.number)}
                            className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-400"
                            title="Calaamadee inuu dhammaaday"
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>
                          <a
                            href={l.link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1"
                          >
                            <div className="text-xs font-semibold text-white">
                              {l.number}. {l.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">{l.description}</div>
                          </a>
                          <a
                            href={l.link}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-0.5 shrink-0 text-indigo-400 hover:text-indigo-300"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {subTab === "quiz" && (
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Imtixaanka Somali AI Academy</h3>
              </div>
              {QUIZ_QUESTIONS.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-slate-950/70 p-4 space-y-2">
                  <div className="text-xs font-semibold text-white">{item.q}</div>
                  <div className="space-y-1.5">
                    {item.options.map((opt, oIdx) => {
                      const picked = answers[idx] === oIdx;
                      const isCorrect = quizSubmitted && oIdx === item.answer;
                      const isWrong = quizSubmitted && picked && oIdx !== item.answer;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => !quizSubmitted && setAnswers({ ...answers, [idx]: oIdx })}
                          className={`block w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                            isCorrect
                              ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
                              : isWrong
                                ? "border-rose-500 bg-rose-500/20 text-rose-200"
                                : picked
                                  ? "border-indigo-500 bg-indigo-500/20 text-white"
                                  : "border-white/10 bg-slate-900 text-slate-300 hover:border-white/25"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setQuizSubmitted(true)}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Hubi Natiijada
                </button>
                {quizSubmitted && (
                  <div className="text-xs font-bold text-emerald-400">
                    🎉 Natiijadaada: {quizScore}/{QUIZ_QUESTIONS.length} ({quizScore * 25} XP)
                  </div>
                )}
              </div>
            </div>
          )}

          {subTab === "certificate" && (
            <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/50 p-6 text-center space-y-4">
              <Award className="mx-auto h-10 w-10 text-amber-400" />
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                Shahaado Dhammaystir · Certificate of Completion
              </div>
              <h3 className="text-2xl font-extrabold text-white">{certName}</h3>
              <p className="mx-auto max-w-md text-xs text-slate-300">
                Wuxuu/Waxay si guul leh uga qayb qaatay barashada <b>Somali AI Academy</b> (
                {totalDoneAll} cashar la dhammaystiray · {totalDoneAll * 25} XP) oo ay diyaarisay{" "}
                <b>Faratoon Open-Source</b>.
              </p>
              <div className="mx-auto max-w-xs">
                <input
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="Geli magacaaga oo buuxa..."
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-center text-xs text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                <Printer className="h-4 w-4" /> Daabac / Save PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
