import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  CalendarCheck,
  Crown,
  Plus,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { createSetterAccount, getAppointments, getProfiles } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";

const EMPTY_FORM = {
  full_name: "",
  email: "",
  password: "",
  is_active: true,
};

export default function TeamPage() {
  const { profile } = useAuth();
  const [people, setPeople] = useState([]);
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  async function load() {
    const [profiles, appointments] = await Promise.all([
      getProfiles(),
      getAppointments(profile),
    ]);
    setPeople(profiles);
    setApps(appointments);
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [profile]);

  const ranked = useMemo(
    () =>
      people
        .map((person) => ({
          ...person,
          count: apps.filter(
            (appointment) =>
              appointment.setter_id === person.id || appointment.closer_id === person.id,
          ).length,
        }))
        .sort((a, b) => b.count - a.count),
    [people, apps],
  );

  async function createSetter(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await createSetterAccount({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: "setter",
        is_active: form.is_active,
      });
      setMessage(`${form.full_name.trim()} can now log in as a setter.`);
      setShowCreate(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (e) {
      setError(e.message || "The setter account could not be created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && <div className="rounded-2xl bg-red-50 p-4 font-bold text-red-700">{error}</div>}
      {message && <div className="rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-700">{message}</div>}

      <section className="surface lux-border relative overflow-hidden rounded-[2rem] p-6">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_center,rgba(124,58,237,.14),transparent_45%)]" />
        <div className="relative grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.16em] text-violet-700">
              <Sparkles size={13} /> Team pulse
            </div>
            <h2 className="mt-4 text-4xl font-black tracking-[-.055em]">Build and manage the setter team.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
              Create setter logins directly from Cyber Hound OS. Each account is securely created in Supabase behind the scenes.
            </p>
          </div>

          <div className="flex flex-col items-stretch gap-3 sm:flex-row md:flex-col">
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-red-800 px-5 py-4 font-black text-white shadow-xl shadow-red-200 transition hover:-translate-y-0.5"
            >
              <UserPlus size={19} /> Add setter
            </button>
            <div className="grid h-24 min-w-32 place-items-center rounded-[1.6rem] bg-slate-950 text-white shadow-2xl">
              <div className="text-center">
                <Users size={22} className="mx-auto text-red-300" />
                <p className="mt-1 text-2xl font-black">{people.filter((p) => p.role === "setter").length}</p>
                <p className="text-[9px] uppercase tracking-[.15em] text-white/40">Setters</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ranked.map((person, index) => (
          <motion.article
            key={person.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -5 }}
            className="surface card-hover rounded-[1.7rem] p-5"
          >
            <div className="flex items-start justify-between">
              <Avatar person={person} />
              {index === 0 && ranked.length > 1 ? (
                <Crown className="text-amber-500" size={22} />
              ) : (
                <Award className="text-slate-300" size={22} />
              )}
            </div>
            <h3 className="mt-4 text-xl font-black">{person.full_name}</h3>
            <p className="mt-1 text-sm text-slate-500">{person.email}</p>
            <div className="mt-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-black capitalize text-red-700">
                  {person.role}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${person.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                  {person.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm font-black">
                <CalendarCheck size={17} className="text-emerald-600" />
                {person.count}
              </div>
            </div>
          </motion.article>
        ))}
      </section>

      <Modal open={showCreate} onClose={() => !busy && setShowCreate(false)} title="Create setter account">
        <form onSubmit={createSetter} className="space-y-5">
          <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            The setter will be created in Supabase automatically and can immediately use the email and temporary password below.
          </div>

          <div>
            <label className="text-sm font-black">Full name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Setter's full name"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3.5 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
            />
          </div>

          <div>
            <label className="text-sm font-black">Company email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="setter@company.com"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3.5 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
            />
          </div>

          <div>
            <label className="text-sm font-black">Temporary password</label>
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 8 characters"
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3.5 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
            />
          </div>

          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-red-600"
            />
            <span>
              <span className="block text-sm font-black">Active immediately</span>
              <span className="text-xs text-slate-500">The setter can log in as soon as the account is created.</span>
            </span>
          </label>

          <button
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-red-800 px-5 py-4 font-black text-white shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Creating setter..." : "Create setter"}
            {!busy && <Plus size={18} />}
          </button>
        </form>
      </Modal>
    </div>
  );
}

function Avatar({ person }) {
  if (person.avatar_url) {
    return <img src={person.avatar_url} className="h-14 w-14 rounded-2xl object-cover shadow-lg" />;
  }

  return (
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-red-500 via-violet-500 to-blue-600 font-black text-white shadow-lg">
      {person.full_name
        ?.split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)}
    </div>
  );
}
