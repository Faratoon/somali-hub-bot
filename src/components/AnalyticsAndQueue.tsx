"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarClock,
  Send,
  ShieldCheck,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";

interface ScheduledPost {
  id: string;
  chatId: string;
  message: string;
  scheduledAt: string;
  status: "pending" | "sent";
}

const LEADERBOARD = [
  { rank: 1, name: "Mohamed Yasin (@Mfaratoon)", badge: "🥇 Aasaasaha", xp: 2450, msgs: 312 },
  { rank: 2, name: "@Joogdhere", badge: "🛡️ Admin Difaac", xp: 1890, msgs: 224 },
  { rank: 3, name: "Amina H.", badge: "📚 Akhriste Sare", xp: 1420, msgs: 168 },
  { rank: 4, name: "Abdirahman K.", badge: "🤖 AI Arday", xp: 1150, msgs: 130 },
  { rank: 5, name: "Hodan M.", badge: "✨ Firfircoon", xp: 940, msgs: 98 },
];

export default function AnalyticsAndQueue({
  adminSecret,
  defaultChatId,
}: {
  adminSecret: string;
  defaultChatId: string;
}) {
  const [queue, setQueue] = useState<ScheduledPost[]>([]);
  const [qChatId, setQChatId] = useState(defaultChatId);
  const [qMsg, setQMsg] = useState("");
  const [qDate, setQDate] = useState("");
  const [qStatus, setQStatus] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("somali_hub_queue");
      if (saved) setQueue(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (defaultChatId && !qChatId) setQChatId(defaultChatId);
  }, [defaultChatId, qChatId]);

  function saveQueue(next: ScheduledPost[]) {
    setQueue(next);
    try {
      localStorage.setItem("somali_hub_queue", JSON.stringify(next));
    } catch {}
  }

  function addScheduled(e: React.FormEvent) {
    e.preventDefault();
    if (!qChatId.trim() || !qMsg.trim()) return;
    const item: ScheduledPost = {
      id: String(Date.now()),
      chatId: qChatId.trim(),
      message: qMsg.trim(),
      scheduledAt: qDate || "Jadwal dhow",
      status: "pending",
    };
    saveQueue([item, ...queue]);
    setQMsg("");
    setQStatus("✅ Waxaa lagu daray Scheduled Queue!");
  }

  async function sendNow(item: ScheduledPost) {
    setQStatus("Diraya...");
    try {
      const res = await fetch("/api/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "broadcast",
          chatId: item.chatId,
          message: item.message,
          secret: adminSecret,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        saveQueue(queue.map((q) => (q.id === item.id ? { ...q, status: "sent" } : q)));
        setQStatus(`✅ Farriinta waa loo diray ${item.chatId}!`);
      } else {
        setQStatus(`⚠️ ${data.description || data.error || "Waa fashilmay"}`);
      }
    } catch {
      setQStatus("❌ Khalad ayaa dhacay.");
    }
  }

  function removePost(id: string) {
    saveQueue(queue.filter((q) => q.id !== id));
  }

  return (
    <div className="space-y-6">
      {/* Limzo Analytics & Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Spam la Jilaafay</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">100% Active</div>
          <div className="mt-0.5 text-[11px] text-emerald-400">Anti-Spam &amp; Scam Shield ON</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Xubnaha Firfircoon</span>
            <Users className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">5 Top</div>
          <div className="mt-0.5 text-[11px] text-indigo-300">Karma / XP Gamification</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Scheduled Queue</span>
            <BarChart3 className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">{queue.length}</div>
          <div className="mt-0.5 text-[11px] text-cyan-300">Qoraallo diyaarsan</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Scheduled Posts Queue */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Scheduled Posts &amp; Queue</h3>
          </div>
          <form onSubmit={addScheduled} className="space-y-2.5">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={qChatId}
                onChange={(e) => setQChatId(e.target.value)}
                placeholder="@channel ama Group ID"
                className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <input
                type="datetime-local"
                value={qDate}
                onChange={(e) => setQDate(e.target.value)}
                className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <textarea
              rows={2}
              value={qMsg}
              onChange={(e) => setQMsg(e.target.value)}
              placeholder="Qor farriinta aad jadwalka ku darayso..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-cyan-500 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
            >
              ➕ Ku Dar Jadwalka (Queue)
            </button>
          </form>

          {qStatus && <p className="text-xs font-medium text-cyan-300">{qStatus}</p>}

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {queue.length === 0 ? (
              <p className="text-xs text-slate-500">Weli qoraal jadwalka kuma jiro.</p>
            ) : (
              queue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/80 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-indigo-300">
                      <span>{item.chatId}</span>
                      <span className="text-slate-500">· {item.scheduledAt}</span>
                      {item.status === "sent" && (
                        <span className="text-emerald-400">✅ La diray</span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-200">{item.message}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => sendNow(item)}
                      title="Dir Hadda"
                      className="rounded-lg bg-indigo-600/20 p-1.5 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePost(item.id)}
                      title="Tirtir"
                      className="rounded-lg bg-rose-600/20 p-1.5 text-rose-300 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Limzo Gamification Leaderboard */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Limzo Leaderboard &amp; Karma XP</h3>
            </div>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
              Weekly Top
            </span>
          </div>
          <div className="space-y-2">
            {LEADERBOARD.map((m) => (
              <div
                key={m.rank}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-950/70 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600/20 text-xs font-bold text-indigo-300">
                    #{m.rank}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-white">{m.name}</div>
                    <div className="text-[10px] text-slate-400">{m.badge}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-emerald-400">{m.xp} XP</div>
                  <div className="text-[10px] text-slate-500">{m.msgs} msgs</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
