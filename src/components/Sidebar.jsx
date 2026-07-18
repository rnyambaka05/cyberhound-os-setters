import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, CalendarDays, ClipboardList, Database, LayoutDashboard, LogOut, Settings, ShieldCheck, Target, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const setterLinks = [
  ["/today", "Today", ClipboardList],
  ["/appointments", "Appointments", CalendarDays],
  ["/pipeline", "Pipeline", Target],
  ["/playbook", "Playbook", BookOpen],
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/settings", "Settings", Settings],
];
const adminLinks = [
  ["/dashboard", "Command Center", LayoutDashboard],
  ["/today", "Today", ClipboardList],
  ["/appointments", "Appointments", CalendarDays],
  ["/pipeline", "Pipeline", Target],
  ["/playbook", "Playbook", BookOpen],
  ["/team", "Team", Users],
  ["/repository", "Lead Repository", Database],
  ["/settings", "Settings", Settings],
];

export default function Sidebar() {
  const { profile, signOut } = useAuth();
  const links = profile?.role === "admin" ? adminLinks : setterLinks;
  return <aside className="relative hidden min-h-screen overflow-hidden bg-[#080d1b] text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(229,31,43,.25),transparent_30%),radial-gradient(circle_at_100%_70%,rgba(37,99,235,.16),transparent_38%)]" />
    <div className="relative z-10 flex h-full flex-col px-5 pb-5">
      <div className="flex min-h-[132px] w-full items-center justify-center overflow-hidden px-1 py-4"><img src="/logo.png" alt="Cyber Hound Security" className="h-auto w-full max-w-[290px] object-contain drop-shadow-[0_14px_35px_rgba(229,31,43,0.28)]" /></div>
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.045] p-3 backdrop-blur-xl"><div className="flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-[0.18em] text-white/38">Live workspace</span><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,.8)]" /></div><p className="mt-2 text-xs leading-5 text-white/58">Open Today, finish the next action, and keep moving.</p></div>
      <nav className="mt-5 space-y-1.5">{links.map(([to,label,Icon],index)=><motion.div key={to} initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} transition={{delay:index*.035}}><NavLink to={to} className={({isActive})=>`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${isActive?"bg-gradient-to-r from-red-600/40 via-red-500/15 to-white/[0.06] text-white shadow-lg shadow-red-950/20":"text-white/58 hover:bg-white/[0.055] hover:text-white"}`}><span className="grid h-8 w-8 place-items-center rounded-xl bg-white/[0.045] transition group-hover:bg-white/10"><Icon size={17}/></span><span>{label}</span></NavLink></motion.div>)}</nav>
      <div className="mt-auto"><div className="mb-3 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.08] to-white/[0.035] p-3"><div className="flex items-center gap-3"><Avatar profile={profile}/><div className="min-w-0"><p className="truncate text-sm font-black">{profile?.full_name||"Team member"}</p><p className="truncate text-xs capitalize text-white/42">{profile?.role||"setter"}</p></div></div><button onClick={signOut} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.08] px-3 py-2.5 text-sm font-bold text-white/76 transition hover:bg-white/[0.14] hover:text-white"><LogOut size={15}/>Log out</button></div><div className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/24"><ShieldCheck size={13}/>Internal system</div></div>
    </div>
  </aside>;
}
function Avatar({profile}){if(profile?.avatar_url)return <img src={profile.avatar_url} alt="" className="h-11 w-11 rounded-xl object-cover ring-2 ring-white/10"/>;const initials=(profile?.full_name||"User").split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();return <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-red-500 to-blue-600 text-sm font-black shadow-lg">{initials}</div>}
