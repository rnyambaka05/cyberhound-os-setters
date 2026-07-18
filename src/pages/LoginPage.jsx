import { useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  LockKeyhole,
  MessageSquareText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

/*
  Change this number whenever you replace conversation.mp4
  while keeping the same filename. This prevents the browser
  from showing an older cached version of the video.
*/
const VIDEO_VERSION = "3";

export default function LoginPage() {
  const { user, signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function submit(event) {
    event.preventDefault();

    setBusy(true);
    setError("");

    const { error: authError } = await signIn(email, password);

    if (authError) {
      setError(authError.message);
    }

    setBusy(false);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b17] text-white">
      {/* Full-width real conversation video */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <video
          key={VIDEO_VERSION}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full scale-[1.035] object-cover opacity-[0.82]"
          style={{
            objectPosition: "38% center",
            filter: "brightness(1.08) contrast(1.08) saturate(0.92)",
          }}
        >
          <source
            src={`/conversation.mp4?v=${VIDEO_VERSION}`}
            type="video/mp4"
          />
        </video>

        {/* Seamless horizontal fade with no visible video edge */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,11,23,.72)_0%,rgba(7,11,23,.34)_14%,rgba(7,11,23,.12)_34%,rgba(7,11,23,.16)_53%,rgba(7,11,23,.42)_69%,rgba(7,11,23,.78)_85%,rgba(7,11,23,.96)_100%)]" />

        {/* Seamless vertical fade */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,23,.78)_0%,rgba(7,11,23,.20)_17%,rgba(7,11,23,.05)_47%,rgba(7,11,23,.30)_76%,rgba(7,11,23,.94)_100%)]" />

        {/* Extra shadow behind the main heading */}
        <div className="absolute inset-y-0 left-0 w-[31%] bg-gradient-to-r from-[#070b17]/90 via-[#070b17]/44 to-transparent" />

        {/* Smooth transition behind the login side */}
        <div className="absolute inset-y-0 right-0 w-[45%] bg-gradient-to-l from-[#070b17]/96 via-[#070b17]/67 to-transparent" />

        {/* Red aura surrounding the people */}
        <motion.div
          animate={{
            scale: [1, 1.045, 1],
            opacity: [0.12, 0.2, 0.12],
            x: [0, 14, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-[10%] top-[15%] h-[660px] w-[770px] rounded-[48%] bg-red-500/15 blur-[150px]"
        />

        {/* Violet aura connecting people to login */}
        <motion.div
          animate={{
            scale: [1.035, 1, 1.035],
            opacity: [0.09, 0.16, 0.09],
            x: [0, -12, 0],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-[36%] top-[21%] h-[590px] w-[690px] rounded-[48%] bg-violet-500/13 blur-[155px]"
        />

        {/* Removes any remaining visual seam near login */}
        <div className="absolute left-[48%] top-[5%] h-[90%] w-[38%] rounded-[50%] bg-[#101529]/15 blur-[110px]" />
      </div>

      {/* Very light overall tint */}
      <div className="pointer-events-none absolute inset-0 bg-[#070b17]/05" />

      {/* Slightly toned-down red around logo */}
      <motion.div
        animate={{
          scale: [1, 1.04, 1],
          opacity: [0.24, 0.34, 0.24],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -left-[210px] top-[-235px] h-[760px] w-[760px] rounded-full bg-red-700/32 blur-[165px]"
      />

      {/* Softer concentrated glow directly behind logo */}
      <div className="pointer-events-none absolute left-[-60px] top-[-70px] h-[390px] w-[590px] rounded-full bg-red-500/12 blur-[110px]" />

      {/* Dark wine-colored glow matching the original look */}
      <div className="pointer-events-none absolute left-[-120px] top-[10px] h-[500px] w-[600px] rounded-full bg-[#7f1422]/16 blur-[135px]" />

      {/* Subtle login-side violet aura */}
      <motion.div
        animate={{
          scale: [1, 1.04, 1],
          opacity: [0.14, 0.22, 0.14],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute right-[-190px] top-1/2 h-[700px] w-[700px] -translate-y-1/2 rounded-full bg-violet-500/17 blur-[175px]"
      />

      {/* Soft atmospheric bridge */}
      <div className="pointer-events-none absolute left-[47%] top-[25%] h-[500px] w-[680px] rounded-full bg-gradient-to-r from-red-500/4 via-violet-500/9 to-violet-400/7 blur-[150px]" />

      {/* Top and bottom fades */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#070b17]/95 via-[#070b17]/45 to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#070b17] via-[#070b17]/72 to-transparent" />

      <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-[1700px] flex-col px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
        <header className="flex min-h-[110px] items-center">
          <img
            src="/logo.png"
            alt="Cyber Hound Security"
            className="h-auto w-[290px] object-contain brightness-[1.08] contrast-[1.05] drop-shadow-[0_18px_48px_rgba(0,0,0,0.58)] sm:w-[350px] lg:w-[400px]"
          />
        </header>

        <div className="grid flex-1 items-center gap-14 py-10 lg:grid-cols-[1.15fr_.85fr] xl:gap-24">
          <motion.section
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b1020]/52 px-4 py-2 shadow-[0_15px_45px_rgba(0,0,0,.18)] backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,.85)]" />

              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/65">
                Private outreach workspace
              </span>
            </div>

            <h1 className="mt-7 max-w-3xl text-5xl font-black leading-[0.95] tracking-[-0.065em] text-white drop-shadow-[0_12px_30px_rgba(0,0,0,.45)] sm:text-6xl xl:text-[5.6rem]">
              Turn conversations
              <span className="block bg-gradient-to-r from-white via-red-100 to-violet-200 bg-clip-text text-transparent">
                into opportunities.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-7 text-white/65 drop-shadow-[0_8px_20px_rgba(0,0,0,.4)] sm:text-lg sm:leading-8">
              Keep every LinkedIn prospect, response, follow-up, appointment,
              and handoff moving through one focused workspace.
            </p>

            <div className="mt-9 grid max-w-2xl gap-3 sm:grid-cols-3">
              <FeatureCard
                icon={MessageSquareText}
                title="Clear outreach"
                text="Know exactly what action comes next."
              />

              <FeatureCard
                icon={Users}
                title="Team visibility"
                text="Keep setter activity easy to follow."
              />

              <FeatureCard
                icon={ShieldCheck}
                title="Private system"
                text="Built only for your internal team."
              />
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="pointer-events-none absolute right-[-8%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-violet-500/10 blur-[125px]" />

            <form
              onSubmit={submit}
              className="relative z-10 w-full max-w-[470px] rounded-[2rem] border border-red-400/30 bg-[#0b1020]/82 p-7 shadow-[0_35px_100px_rgba(0,0,0,.48),0_0_0_1px_rgba(239,68,68,.08),0_0_55px_rgba(185,28,28,.12)] backdrop-blur-2xl sm:p-10"
            >
              <div className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-red-300/60 to-transparent" />

              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-red-400">
                    Secure access
                  </p>

                  <h2 className="mt-3 text-4xl font-black tracking-[-0.05em] text-white">
                    Welcome back
                  </h2>
                </div>

                <div className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.07] text-white shadow-xl">
                  <LockKeyhole size={22} />
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-white/45">
                Enter your company email and password to open your workspace.
              </p>

              <div className="mt-8">
                <label
                  htmlFor="email"
                  className="text-sm font-bold text-white/75"
                >
                  Email
                </label>

                <input
                  id="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@company.com"
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3.5 text-white outline-none transition placeholder:text-white/25 focus:border-red-400/70 focus:bg-white/[0.1] focus:ring-4 focus:ring-red-500/10"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="password"
                  className="text-sm font-bold text-white/75"
                >
                  Password
                </label>

                <input
                  id="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3.5 text-white outline-none transition placeholder:text-white/25 focus:border-red-400/70 focus:bg-white/[0.1] focus:ring-4 focus:ring-red-500/10"
                />
              </div>

              {error && (
                <p className="mt-4 rounded-xl border border-red-400/15 bg-red-500/10 p-3 text-sm font-bold text-red-200">
                  {error}
                </p>
              )}

              <button
                disabled={busy}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-red-600 to-red-800 px-5 py-4 font-black text-white shadow-[0_18px_45px_rgba(185,28,28,.28)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_55px_rgba(185,28,28,.36)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? "Opening workspace..." : "Enter workspace"}

                {!busy && <ArrowRight size={18} />}
              </button>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/30">
                <ShieldCheck size={14} />
                Authorized team members only
              </div>
            </form>
          </motion.section>
        </div>

        <footer className="pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/25">
          Cyber Hound Security LLC
        </footer>
      </div>
    </main>
  );
}

function FeatureCard({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b1020]/55 p-4 shadow-[0_15px_40px_rgba(0,0,0,.18)] backdrop-blur-xl">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.08] text-red-300">
        <Icon size={17} />
      </div>

      <p className="mt-4 text-sm font-black text-white">{title}</p>

      <p className="mt-1 text-xs leading-5 text-white/42">{text}</p>
    </div>
  );
}