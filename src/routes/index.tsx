import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Username Vibes Check — How private is your handle?" },
      {
        name: "description",
        content:
          "A playful little game: rate usernames from Private to Overshare and see how much identity they leak.",
      },
      { property: "og:title", content: "Username Vibes Check" },
      {
        property: "og:description",
        content: "Rate usernames from Private to Overshare in this whimsical privacy game.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Username = {
  handle: string;
  truth: number;
  reveal: string;
  emoji: string;
};

const USERNAMES: Username[] = [
  { handle: "@catloop", truth: 8, emoji: "🐈", reveal: "Reveals: probably likes cats. That's about it." },
  { handle: "@j_roams", truth: 28, emoji: "🧳", reveal: "Hints at a first initial (J) and a wandering vibe. Mild leak." },
  { handle: "@moss.and.tea", truth: 18, emoji: "🍵", reveal: "Aesthetic only — no identity served." },
  { handle: "@jessica1992miami", truth: 88, emoji: "🌴", reveal: "First name + birth year + city. That's a security question trifecta." },
  { handle: "@drmikeoncology", truth: 95, emoji: "🩺", reveal: "First name, title, and medical specialty. Easy to find IRL." },
  { handle: "@sarah.k.realtor.dfw", truth: 92, emoji: "🏡", reveal: "Name, last initial, profession, and metro area." },
  { handle: "@pixel_witch", truth: 12, emoji: "🔮", reveal: "Pure vibes. No personal info." },
  { handle: "@benharris_cpa", truth: 78, emoji: "📊", reveal: "Full-ish name plus profession — searchable on LinkedIn in one try." },
  { handle: "@tinygoblin", truth: 6, emoji: "👹", reveal: "Just a feeling. Beautifully anonymous." },
  { handle: "@mom_of_3_lily_max_eva", truth: 97, emoji: "👶", reveal: "Names your kids. Please don't." },
  { handle: "@kev.from.accounting", truth: 70, emoji: "🧮", reveal: "First name and a very narrow workplace clue." },
  { handle: "@blue_hour_77", truth: 32, emoji: "🌆", reveal: "Maybe a birth year? Maybe a lucky number? Ambiguous." },
];

type Vibe = "private" | "leaky" | "overshare";

const VIBES: { key: Vibe; label: string; icon: string; desc: string; color: string }[] = [
  { key: "private", label: "Private", icon: "🔒", desc: "Locked tight. Mystery wins.", color: "oklch(0.65 0.15 190)" },
  { key: "leaky", label: "Leaky", icon: "💧", desc: "A breadcrumb or two.", color: "oklch(0.78 0.16 70)" },
  { key: "overshare", label: "Overshare", icon: "📣", desc: "Practically a business card.", color: "oklch(0.65 0.22 25)" },
];

function truthVibe(truth: number): Vibe {
  if (truth < 35) return "private";
  if (truth < 75) return "leaky";
  return "overshare";
}

function scoreGuess(guess: Vibe, truth: number) {
  const t = truthVibe(truth);
  const diff = Math.abs(VIBES.findIndex((v) => v.key === guess) - VIBES.findIndex((v) => v.key === t));
  return diff === 0 ? 100 : diff === 1 ? 50 : 0;
}

const ROUNDS = 5;

function Splash({ onStart }: { onStart: () => void }) {
  return (
    <main className="min-h-screen px-6 py-10 flex flex-col items-center justify-center">
      <h1 className="sr-only">Username Vibes Check</h1>
      <section className="splash-in w-full max-w-2xl bg-card rounded-3xl shadow-xl border border-border p-8 md:p-12">
        <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground">
          A tiny privacy game
        </p>
        <p className="mt-3 text-center font-display text-4xl md:text-5xl font-bold text-foreground">
          Username Vibes Check
        </p>
        <p className="mt-4 text-center text-lg text-muted-foreground">
          Some handles are a total mystery. Others are practically a business
          card. Can you tell which is which?
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {VIBES.map((v) => (
            <div
              key={v.key}
              className="rounded-2xl border-2 border-border px-4 py-5 text-center"
            >
              <div className="text-3xl" aria-hidden>
                {v.icon}
              </div>
              <p
                className="mt-2 font-display text-lg font-bold"
                style={{ color: v.color }}
              >
                {v.label}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
            </div>
          ))}
        </div>

        <ol className="mt-8 space-y-3">
          {[
            "We show you a username.",
            "You pick how much it gives away: Private, Leaky, or Overshare.",
            "We tell you the real answer. Five rounds, then your vibe report.",
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                {i + 1}
              </span>
              <span className="text-foreground">{step}</span>
            </li>
          ))}
        </ol>

        <p className="mt-6 rounded-2xl bg-secondary px-5 py-4 text-sm text-muted-foreground">
          Example: <strong className="text-foreground">@jessica1992miami</strong>{" "}
          hands over a first name, a birth year, and a city. That one is
          Overshare.
        </p>

        <button
          onClick={onStart}
          className="mt-8 w-full rounded-full bg-primary text-primary-foreground py-3 font-semibold shadow-md hover:opacity-90 transition"
        >
          Start playing
        </button>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          5 rounds · no sign-up · nothing is saved
        </p>
      </section>
    </main>
  );
}

function Index() {
  const [started, setStarted] = useState(false);
  const [deck, setDeck] = useState<Username[]>([]);
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState<Vibe | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [scores, setScores] = useState<number[]>([]);

  // shuffle on client to avoid SSR hydration mismatch
  useEffect(() => {
    setDeck([...USERNAMES].sort(() => Math.random() - 0.5).slice(0, ROUNDS));
  }, []);

  const current = deck[idx];
  const done = idx >= ROUNDS;
  const total = scores.reduce((a, b) => a + b, 0);
  const avg = scores.length ? Math.round(total / scores.length) : 0;

  if (!started) {
    return <Splash onStart={() => setStarted(true)} />;
  }

  if (!current && !done) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 py-12">
        <p className="text-muted-foreground">Shuffling usernames…</p>
      </main>
    );
  }

  if (done) {
    const verdict =
      avg >= 85
        ? "Privacy Whisperer 🕵️"
        : avg >= 65
          ? "Sharp Eye 👀"
          : avg >= 40
            ? "Getting the Hang of It 🌱"
            : "Trusting Soul 🫶";
    return (
      <main className="min-h-screen flex items-center justify-center px-6 py-12">
        <section className="w-full max-w-xl bg-card rounded-3xl shadow-xl p-10 text-center border border-border">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Final vibe report</p>
          <h1 className="font-display text-5xl font-bold mt-3 text-foreground">{verdict}</h1>
          <p className="mt-4 text-6xl font-display font-bold text-primary">{avg}<span className="text-2xl text-muted-foreground">/100</span></p>
          <p className="mt-4 text-muted-foreground">
            You read {ROUNDS} usernames. Now go audit your own handle 👀
          </p>
          <button
            onClick={() => {
              setDeck([...USERNAMES].sort(() => Math.random() - 0.5).slice(0, ROUNDS));
              setIdx(0);
              setScores([]);
              setGuess(null);
              setRevealed(false);
            }}
            className="mt-8 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground px-8 py-3 font-semibold shadow-md hover:opacity-90 transition"
          >
            Play again
          </button>
        </section>
      </main>
    );
  }

  const correctVibe = revealed ? truthVibe(current.truth) : null;
  const points = revealed && guess ? scoreGuess(guess, current.truth) : 0;
  const truthMeta = correctVibe ? VIBES.find((v) => v.key === correctVibe)! : null;

  return (
    <main className="min-h-screen px-6 py-10 flex flex-col items-center">
      <header className="w-full max-w-2xl flex items-center justify-between text-sm">
        <span className="font-display text-xl font-bold text-foreground">Username Vibes Check</span>
        <span className="text-muted-foreground">
          Round <strong className="text-foreground">{idx + 1}</strong> / {ROUNDS} · Score <strong className="text-foreground">{total}</strong>
        </span>
      </header>

      <h1 className="sr-only">Username Vibes Check</h1>

      <section className="w-full max-w-2xl mt-6 bg-card rounded-3xl shadow-xl border border-border p-8 md:p-12">
        <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground">
          How much does this username leak?
        </p>

        <div className="mt-6 flex flex-col items-center">
          <div className="text-6xl" aria-hidden>{current.emoji}</div>
          <p className="mt-4 font-display text-4xl md:text-5xl font-bold text-foreground break-all text-center">
            {current.handle}
          </p>
        </div>

        <div className="mt-10 grid gap-4">
          {VIBES.map((v) => {
            const selected = guess === v.key;
            const isCorrect = revealed && correctVibe === v.key;
            const isClose = revealed && guess === v.key && correctVibe !== v.key && points === 50;
            const isMiss = revealed && guess === v.key && correctVibe !== v.key && points === 0;
            return (
              <button
                key={v.key}
                disabled={revealed}
                onClick={() => setGuess(v.key)}
                className={[
                  "w-full text-left rounded-2xl border-2 px-5 py-4 transition",
                  "hover:scale-[1.01] active:scale-[0.99]",
                  isCorrect
                    ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                    : isClose
                      ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20"
                      : isMiss
                        ? "border-red-400 bg-red-50 dark:bg-red-900/20"
                        : selected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-transparent hover:border-muted-foreground/40",
                  revealed ? "cursor-default" : "cursor-pointer",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{v.icon}</span>
                  <div>
                    <span className="font-display text-xl font-bold text-foreground">{v.label}</span>
                    <p className="text-sm text-muted-foreground">{v.desc}</p>
                  </div>
                  {isCorrect && <span className="ml-auto text-green-600 font-bold text-sm">✓ Correct</span>}
                  {isClose && <span className="ml-auto text-amber-600 font-bold text-sm">~ Close</span>}
                  {isMiss && <span className="ml-auto text-red-500 font-bold text-sm">✗ Nope</span>}
                </div>
              </button>
            );
          })}
        </div>

        {!revealed ? (
          <button
            onClick={() => {
              if (!guess) return;
              setRevealed(true);
              setScores((s) => [...s, scoreGuess(guess, current.truth)]);
            }}
            disabled={!guess}
            className="mt-8 w-full rounded-full bg-primary text-primary-foreground py-3 font-semibold shadow-md hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Lock it in
          </button>
        ) : (
          <div className="mt-8 rounded-2xl bg-secondary p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-wider text-muted-foreground">Real answer</span>
              <span className="font-display text-xl font-bold" style={{ color: truthMeta?.color }}>
                {truthMeta?.label}
              </span>
            </div>
            <p className="mt-2 text-foreground">{current.reveal}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">You scored</span>
              <span className="font-display text-3xl font-bold text-primary">+{points}</span>
            </div>
            <button
              onClick={() => {
                setIdx((i) => i + 1);
                setGuess(null);
                setRevealed(false);
              }}
              className="mt-5 w-full rounded-full bg-foreground text-background py-3 font-semibold hover:opacity-90 transition"
            >
              {idx + 1 === ROUNDS ? "See my vibe report" : "Next username →"}
            </button>
          </div>
        )}
      </section>

      <p className="mt-8 text-xs text-muted-foreground max-w-md text-center">
        A whimsical reminder that handles can quietly hand out your name, age, city, and job.
      </p>
    </main>
  );
}
