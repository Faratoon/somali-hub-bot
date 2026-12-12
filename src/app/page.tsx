"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Bot,
  GraduationCap,
  Send,
  ShieldCheck,
  Sparkles,
  Search,
  ExternalLink,
  Megaphone,
  CheckCircle2,
} from "lucide-react";

interface Book {
  id: string;
  title: string;
  link: string;
  category: string;
  type: string;
}

interface Lesson {
  number: number;
  title: string;
  link: string;
  description: string;
}

interface Course {
  id: number;
  name: string;
  emoji: string;
  description: string;
  lessons: Lesson[];
}

type Tab = "overview" | "books" | "ai" | "manager";

export default function Home() {
  const [tab, setTab] = useState<Tab>("overview");

  // Books state
  const [books, setBooks] = useState<Book[]>([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [bookQuery, setBookQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");

  // Courses & AI state
  const [courses, setCourses] = useState<Course[]>([]);
  const [totalLessons, setTotalLessons] = useState(0);
  const [activeCourse, setActiveCourse] = useState<number>(0);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiProvider, setAiProvider] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Manager / Broadcast state
  const [chatId, setChatId] = useState("");
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [adminSecret, setAdminSecret] = useState("somali-hub-admin");
  const [broadcastStatus, setBroadcastStatus] = useState("");
  const [antiSpam, setAntiSpam] = useState(true);
  const [welcomeMsg, setWelcomeMsg] = useState(true);

  // Weekly AI Teacher state
  const [weeklySubject, setWeeklySubject] = useState("English for Somali Beginners");
  const [weeklyNumber, setWeeklyNumber] = useState(1);
  const [weeklyLoading, setWeeklyLoading] = useState(false);
  const [weeklyPreview, setWeeklyPreview] = useState("");
  const [weeklyStatus, setWeeklyStatus] = useState("");
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        setCourses(d.courses || []);
        setTotalLessons(d.totalLessons || 0);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ q: bookQuery, category: selectedCat, limit: "24" });
    fetch(`/api/books?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setBooks(d.results || []);
        setTotalBooks(d.total || 0);
        setCategories(d.categories || []);
      })
      .catch(() => {});
  }, [bookQuery, selectedCat]);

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

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    setBroadcastStatus("Diraya...");
    try {
      const res = await fetch("/api/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "broadcast",
          chatId,
          message: broadcastMsg,
          secret: adminSecret,
        }),
      });
      const data = await res.json();
      setBroadcastStatus(
        data.ok
          ? "✅ Farriinta waa loo diray Channel/Group-ka!"
          : `⚠️ ${data.description || data.error || "Waa fashilmay (hubi TELEGRAM_BOT_TOKEN)"}`
      );
    } catch {
      setBroadcastStatus("❌ Khalad ayaa dhacay.");
    }
  }

  async function handleWeeklyLesson(sendToTelegram: boolean) {
    setWeeklyLoading(true);
    setWeeklyStatus(sendToTelegram ? "AI-ga ayaa casharka diyaarinaya oo diraya..." : "AI-ga ayaa casharka diyaarinaya...");
    try {
      const res = await fetch("/api/cron/weekly-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: sendToTelegram ? chatId : "",
          subject: weeklySubject,
          weekNumber: weeklyNumber,
          secret: adminSecret,
        }),
      });
      const data = await res.json();
      setWeeklyPreview(data.lesson || "");
      setWeeklyStatus(
        data.ok
          ? sendToTelegram
            ? `✅ Casharka Todobaadka #${weeklyNumber} waa loo diray ${chatId}!`
            : `✅ Casharka waa diyaar (${data.provider})!`
          : `⚠️ ${data.error || data.telegram?.description || "Waa fashilmay"}`
      );
    } catch {
      setWeeklyStatus("❌ Khalad ayaa dhacay.");
    } finally {
      setWeeklyLoading(false);
    }
  }

  return (
    <div className="min-h-screen text-slate-100">
      {/* Top Navbar (Limzo-style) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05070e]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-white">Somali Hub</h1>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Baahiyebot · Baadhis · Limzo Mode</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
            {[
              { id: "overview", label: "Guud", icon: Sparkles },
              { id: "books", label: "Buugaag", icon: BookOpen },
              { id: "ai", label: "AI & Casharro", icon: GraduationCap },
              { id: "manager", label: "Groups & Channels", icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as Tab)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Dedicated Add Group / Channel Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setAddMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110"
            >
              <span>➕ Add Group / Channel</span>
            </button>
            {addMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-[#0b1020] p-2 shadow-2xl">
                <a
                  href="https://t.me/baadhisbuugbot?startgroup=true&admin=delete_messages+restrict_members+pin_messages"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setAddMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500/15"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <div>
                    <div>Ku Dar Group (Admin)</div>
                    <div className="text-[10px] font-normal text-slate-400">Anti-Spam + Welcome + /ai</div>
                  </div>
                </a>
                <a
                  href="https://t.me/baadhisbuugbot?startchannel=true&admin=post_messages+edit_messages+delete_messages"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setAddMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500/15"
                >
                  <Megaphone className="h-4 w-4 text-indigo-400" />
                  <div>
                    <div>Ku Dar Channel (Admin)</div>
                    <div className="text-[10px] font-normal text-slate-400">Broadcast + Cashar Todobaadle</div>
                  </div>
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-8">
            <section className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/50 p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-300 ring-1 ring-blue-500/30">
                🇸🇴 100% Bilaash Ardayda & Bulshada Soomaaliyeed
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Hal Bot oo Mideeya Waxbarashada AI, Buugaagta, iyo Maamulka Telegram
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                Sida <b>Limzo</b> oo kale, Somali Hub Bot wuxuu kuu maamulayaa Groups &amp; Channels
                (anti-spam, welcome, auto-posting), isla markaana wuxuu ardayda u furaa{" "}
                <b>Baahiyebot</b> (casharro AI + Gemini/DeepSeek bilaash ah) iyo{" "}
                <b>Baadhis Buug</b> (maktabadda buugaagta Soomaaliyeed).
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setTab("books")}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <BookOpen className="h-4 w-4" /> Raadi Buugaag ({totalBooks})
                </button>
                <button
                  onClick={() => setTab("ai")}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 ring-1 ring-slate-700 hover:bg-slate-700"
                >
                  <GraduationCap className="h-4 w-4" /> Casharrada AI ({totalLessons})
                </button>
                <button
                  onClick={() => setTab("manager")}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600/20 px-4 py-2.5 text-sm font-semibold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-600/30"
                >
                  <ShieldCheck className="h-4 w-4" /> Maamul Groups &amp; Channels
                </button>
              </div>
            </section>

            {/* 3 Pillars */}
            <section className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <ShieldCheck className="h-7 w-7 text-emerald-400" />
                <h3 className="mt-3 text-base font-bold text-white">1. Groups &amp; Channels (Limzo)</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Anti-spam otomaatig ah oo tirtira links-ka khayaanada, soo dhaweynta xubnaha cusub,
                  iyo dirista qoraallada (broadcast) ee channels &amp; groups.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <GraduationCap className="h-7 w-7 text-blue-400" />
                <h3 className="mt-3 text-base font-bold text-white">2. Baahiyebot + Free AI</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {courses.length} koorso iyo {totalLessons}+ cashar AI ah oo af-Soomaali ah, oo lagu
                  daray Macallin AI ah (Gemini Free / DeepSeek) oo ardayda u jawaaba.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <BookOpen className="h-7 w-7 text-purple-400" />
                <h3 className="mt-3 text-base font-bold text-white">3. Baadhis Buug</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  In ka badan {totalBooks} buug oo af-Soomaali ah (PDF &amp; Telegram) oo hal
                  ilbiriqsi lagu baadhi karo gudaha web-ka ama bot-ka (<code>/buug</code>).
                </p>
              </div>
            </section>
          </div>
        )}

        {/* BOOKS TAB */}
        {tab === "books" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">📚 Baadhis Buug ({totalBooks} Buug)</h2>
                <p className="text-xs text-slate-400">
                  Raadi buug kasta oo Soomaali ah, ama Telegram ku qor <code>/buug magaca</code>.
                </p>
              </div>
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  value={bookQuery}
                  onChange={(e) => setBookQuery(e.target.value)}
                  placeholder="Raadi magaca buugga..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCat("all")}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  selectedCat === "all"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:text-white"
                }`}
              >
                Dhammaan
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCat(c)}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    selectedCat === c
                      ? "bg-blue-600 text-white"
                      : "bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((b) => (
                <a
                  key={b.id}
                  href={b.link}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-blue-500/50 hover:bg-slate-900"
                >
                  <div>
                    <span className="inline-block rounded-md bg-purple-500/15 px-2 py-0.5 text-[11px] font-medium capitalize text-purple-300">
                      {b.category}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold text-white group-hover:text-blue-400">
                      {b.title}
                    </h3>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="uppercase">{b.type}</span>
                    <span className="inline-flex items-center gap-1 text-blue-400">
                      Fur <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* AI & COURSES TAB */}
        {tab === "ai" && (
          <div className="grid gap-6 lg:grid-cols-5">
            {/* Free AI Tutor */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-400" />
                <h2 className="text-base font-bold text-white">Macallin AI Bilaash ah</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Weydii su&apos;aal kasta (Gemini Free / DeepSeek). Telegram: <code>/ai su&apos;aal</code>
              </p>

              <form onSubmit={handleAskAI} className="mt-4 space-y-3">
                <textarea
                  rows={3}
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Tusaale: Ii sharax sida chatbot loo dhiso..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" /> {aiLoading ? "Fikiraya..." : "Weydii AI"}
                </button>
              </form>

              {aiAnswer && (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
                  {aiProvider && (
                    <div className="mb-2 text-[11px] font-semibold text-blue-400">
                      Provider: {aiProvider}
                    </div>
                  )}
                  {aiAnswer}
                </div>
              )}
            </div>

            {/* Courses Explorer */}
            <div className="space-y-4 lg:col-span-3">
              <div className="flex flex-wrap gap-2">
                {courses.map((c, idx) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveCourse(idx)}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      activeCourse === idx
                        ? "bg-blue-600 text-white"
                        : "bg-slate-900 text-slate-400 ring-1 ring-slate-800 hover:text-white"
                    }`}
                  >
                    {c.name} ({c.lessons.length})
                  </button>
                ))}
              </div>

              {courses[activeCourse] && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                  <h3 className="text-base font-bold text-white">{courses[activeCourse].name}</h3>
                  <p className="mt-1 text-xs text-slate-400">{courses[activeCourse].description}</p>
                  <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                    {courses[activeCourse].lessons.map((l) => (
                      <a
                        key={l.number}
                        href={l.link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3 hover:border-blue-500/50"
                      >
                        <div>
                          <div className="text-xs font-semibold text-white">
                            {l.number}. {l.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">{l.description}</div>
                        </div>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* GROUPS & CHANNELS MANAGER TAB */}
        {tab === "manager" && (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Limzo-style Protection Controls */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Ilaalinta Groups-ka (Limzo Mode)</h2>
              </div>
              <p className="text-xs text-slate-400">
                Bot-ka ku dar group-kaaga ama channel-kaaga <b>Admin</b> ahaan hal click:
              </p>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href="https://t.me/baadhisbuugbot?startgroup=true&admin=delete_messages+restrict_members+pin_messages"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  ➕ Ku Dar Group (Admin)
                </a>
                <a
                  href="https://t.me/baadhisbuugbot?startchannel=true&admin=post_messages+edit_messages+delete_messages"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  ➕ Ku Dar Channel (Admin)
                </a>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div>
                    <div className="text-sm font-medium text-white">Anti-Spam &amp; Scam Links</div>
                    <div className="text-xs text-slate-400">Tirtir links-ka crypto/spam otomaatig</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={antiSpam}
                    onChange={(e) => setAntiSpam(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>

                <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div>
                    <div className="text-sm font-medium text-white">Welcome Message</div>
                    <div className="text-xs text-slate-400">Soo dhawee xubnaha cusub + /buug &amp; /ai</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={welcomeMsg}
                    onChange={(e) => setWelcomeMsg(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-4 text-xs text-blue-200 space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-400" /> Webhook URL (Vercel)
                </div>
                <code className="block break-all rounded bg-slate-950 px-2 py-1 text-[11px] text-blue-300">
                  /api/telegram/webhook
                </code>
              </div>
            </div>

            {/* Channel / Group Broadcaster */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-blue-400" />
                <h2 className="text-base font-bold text-white">Dir Qoraal (Channel / Group Post)</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                U dir ogeysiis ama cashar toos ah Channel-kaaga (<code>@channel</code>) ama Group ID.
              </p>

              <form onSubmit={handleBroadcast} className="mt-4 space-y-3">
                <input
                  value={chatId}
                  onChange={(e) => setChatId(e.target.value)}
                  placeholder="@channel_username ama -1001234567890"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <textarea
                  rows={4}
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  placeholder="Qor farriinta aad u dirayso group-ka ama channel-ka..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <input
                  type="password"
                  value={adminSecret}
                  onChange={(e) => setAdminSecret(e.target.value)}
                  placeholder="Admin Secret"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <Send className="h-4 w-4" /> Dir Hadda
                </button>
              </form>

              {broadcastStatus && (
                <p className="mt-3 text-xs font-medium text-slate-200">{broadcastStatus}</p>
              )}
            </div>

            {/* Weekly AI Teacher & Auto-Scheduling (Limzo / Auto-Poster) */}
            <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-6 md:col-span-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-400" />
                  <h2 className="text-base font-bold text-white">
                    AI Bare Todobaadle (Auto-Posting &amp; Scheduling)
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
                  ⏰ Auto-Cron: Jimco kasta 15:00 UTC
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Dooro maaddada (tusaale English ama AI), AI-gu todobaad kasta cashar cusub ayuu diyaarinayaa oo toos ugu dirayaa Channel-kaaga.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <input
                  value={weeklySubject}
                  onChange={(e) => setWeeklySubject(e.target.value)}
                  placeholder="Maaddada (tusaale: English for Beginners)"
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none sm:col-span-2"
                />
                <input
                  type="number"
                  min={1}
                  value={weeklyNumber}
                  onChange={(e) => setWeeklyNumber(Number(e.target.value))}
                  placeholder="Week #"
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={weeklyLoading}
                  onClick={() => handleWeeklyLesson(false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white ring-1 ring-slate-700 hover:bg-slate-700 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Diyaari Preview (AI)
                </button>
                <button
                  type="button"
                  disabled={weeklyLoading || !chatId.trim()}
                  onClick={() => handleWeeklyLesson(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Samee &amp; U Dir Channel-ka Hadda
                </button>
              </div>

              {weeklyStatus && <p className="mt-3 text-xs font-medium text-indigo-300">{weeklyStatus}</p>}
              {weeklyPreview && (
                <div className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
                  {weeklyPreview}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-slate-800/80 bg-slate-950/60 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-400 sm:flex-row">
          <div>🇸🇴 Somali Hub Bot — Open-Source for the Somali Community</div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://dhegeysobuug.substack.com"
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 hover:underline"
            >
              🎧 Dhegeyso Buug (Substack)
            </a>
            <a
              href="https://t.me/Mfaratoon"
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:underline"
            >
              📞 Caawin: @Mfaratoon
            </a>
            <a
              href="https://github.com/Faratoon"
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:underline"
            >
              💻 GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
