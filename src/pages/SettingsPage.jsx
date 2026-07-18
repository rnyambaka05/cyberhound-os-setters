import { useRef, useState } from "react";
import { Camera, Check, Mail, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, uploadAvatar } from "../services/api";

export default function SettingsPage(){
  const {profile,refreshProfile}=useAuth();
  const [name,setName]=useState(profile?.full_name||"");
  const [busy,setBusy]=useState(false);const[msg,setMsg]=useState("");const input=useRef();
  async function save(){setBusy(true);setMsg("");try{await updateProfile(profile.id,{full_name:name});await refreshProfile();setMsg("Profile updated.")}catch(e){setMsg(e.message)}finally{setBusy(false)}}
  async function choose(e){const file=e.target.files?.[0];if(!file)return;setBusy(true);setMsg("");try{const url=await uploadAvatar(profile.id,file);await updateProfile(profile.id,{avatar_url:url});await refreshProfile();setMsg("Profile image updated.")}catch(err){setMsg(err.message)}finally{setBusy(false)}}
  return <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
    <section className="surface lux-border relative overflow-hidden rounded-[2rem] p-6 text-center">
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-red-500/18 via-violet-400/10 to-blue-500/18"/>
      <div className="relative mt-8 inline-block"><Avatar profile={profile}/><button onClick={()=>input.current?.click()} className="absolute -bottom-2 -right-2 grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 text-white shadow-xl"><Camera size={18}/></button><input ref={input} type="file" accept="image/*" onChange={choose} className="hidden"/></div>
      <h2 className="mt-5 text-2xl font-black">{profile?.full_name}</h2><p className="mt-1 text-sm text-slate-500">{profile?.email}</p><span className="mt-4 inline-flex rounded-full bg-red-50 px-3 py-1.5 text-xs font-black capitalize text-red-700">{profile?.role}</span>
      <p className="mt-5 text-sm leading-6 text-slate-500">Use a clear headshot so teammates can recognize activity and ownership instantly.</p>
    </section>
    <div className="space-y-5">
      <section className="surface rounded-[2rem] p-6"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><UserRound size={20}/></div><div><h3 className="font-black">Identity</h3><p className="text-xs text-slate-500">Shown throughout the workspace.</p></div></div><label className="mt-6 block text-sm font-black">Full name</label><input value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"/><label className="mt-5 block text-sm font-black">Company email</label><div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-500"><Mail size={17}/>{profile?.email}</div><button disabled={busy} onClick={save} className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-[#9f1239] px-5 py-3 font-black text-white disabled:opacity-50">Save changes <Check size={17}/></button>{msg&&<p className="mt-3 text-sm font-bold text-slate-600">{msg}</p>}</section>
      <section className="grid gap-4 md:grid-cols-2"><Info icon={ShieldCheck} title="Role access" text="Menus and data adapt automatically to admin, setter, or closer access."/><Info icon={SlidersHorizontal} title="Workspace preferences" text="Personal notification and display controls can be added here next."/></section>
    </div>
  </div>
}
function Avatar({profile}){if(profile?.avatar_url)return <img src={profile.avatar_url} alt="Profile" className="relative h-32 w-32 rounded-[2rem] object-cover ring-8 ring-white shadow-2xl"/>;const initials=(profile?.full_name||'User').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();return <div className="relative grid h-32 w-32 place-items-center rounded-[2rem] bg-gradient-to-br from-red-500 via-violet-500 to-blue-600 text-3xl font-black text-white ring-8 ring-white shadow-2xl">{initials}</div>}
function Info({icon:Icon,title,text}){return <div className="surface rounded-[1.6rem] p-5"><div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white"><Icon size={18}/></div><h4 className="mt-4 font-black">{title}</h4><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>}
