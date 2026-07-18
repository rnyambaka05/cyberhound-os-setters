import { motion } from "framer-motion";
import { Check, Copy, Edit3, MessageCircle, MousePointerClick, Plus, Save, Trash2, Video, Waves, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { createPlaybookItem, deletePlaybookItem, getPlaybookItems, updatePlaybookItem } from "../services/api";
import Modal from "../components/Modal";

const fallbackSteps = [
  { id: "fallback-1", icon_name: "MousePointerClick", title: "Create familiarity", eyebrow: "Warm up", body: "Engage with one real detail from a recent post. Recognition comes before the request.", script: "Comment formula: genuine reaction + one specific detail from the post.", media_url: "", position: 1 },
  { id: "fallback-2", icon_name: "MessageCircle", title: "Make the connection natural", eyebrow: "48 hours later", body: "Reference the conversation or post where they may remember your name.", script: "Hey [First Name], it’s [Your Name] here from your post about [topic]. Thought it made a lot of sense, so I wanted to connect.", media_url: "", position: 2 },
  { id: "fallback-3", icon_name: "Video", title: "Put a face to the name", eyebrow: "After acceptance", body: "Keep the video short, specific, and pressure-free.", script: "Hey [First Name], [Your Name] here. Just wanted to put a face to the name since we connected. I noticed [specific observation]. I put together a quick cybersecurity risk snapshot. Happy to send it over—no strings attached.", media_url: "", position: 3 },
  { id: "fallback-4", icon_name: "Waves", title: "Reopen the conversation", eyebrow: "72 hours later", body: "A relaxed question is easier to answer than another pitch.", script: "Hey [First Name], just wanted to check in. Was this interesting, or did I completely miss the mark?", media_url: "", position: 4 },
];
const comments = ["Great point about [topic]. The part about [specific detail] stood out.", "Congratulations on the milestone. That is a huge step for the team.", "I like how you explained [specific idea]. Very practical.", "This is something more firm owners should be paying attention to.", "Strong perspective, especially the point about [detail].", "I had not thought about it from that angle. Solid insight."];
const icons = { MousePointerClick, MessageCircle, Video, Waves };
const blank = { title: "", eyebrow: "", body: "", script: "", media_url: "", icon_name: "MessageCircle" };

export default function PlaybookPage() {
  const { profile } = useAuth();
  const [steps, setSteps] = useState([]);
  const [copied, setCopied] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const items = await getPlaybookItems();
      setSteps(items.length ? items : fallbackSteps);
    } catch (err) {
      setSteps(fallbackSteps);
      setError("Run the included setter-operations upgrade SQL to enable admin playbook editing. The current scripts are still available.");
    }
  }
  useEffect(() => { load(); }, []);

  function copy(text) { navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(""), 1400); }
  function openNew() { setEditing("new"); setForm(blank); setError(""); }
  function openEdit(step) { setEditing(step.id); setForm({ title: step.title, eyebrow: step.eyebrow, body: step.body, script: step.script, media_url: step.media_url || "", icon_name: step.icon_name || "MessageCircle" }); setError(""); }

  async function save(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      if (editing === "new") await createPlaybookItem({ ...form, position: steps.length + 1 });
      else await updatePlaybookItem(editing, form);
      setEditing(null); await load();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this playbook section?")) return;
    try { await deletePlaybookItem(id); await load(); } catch (err) { setError(err.message); }
  }

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>{error && <p className="rounded-2xl bg-amber-50 p-3 text-sm font-bold text-amber-700">{error}</p>}</div>
      {profile?.role === "admin" && <button onClick={openNew} className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 font-black text-white"><Plus size={17}/> Add section</button>}
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
      <section className="space-y-4">{steps.map((step, index) => {
        const Icon = icons[step.icon_name] || MessageCircle;
        return <motion.article key={step.id} initial={{opacity:0,x:-18}} animate={{opacity:1,x:0}} transition={{delay:index*.07}} className="surface card-hover rounded-[1.8rem] p-5 md:p-6">
          <div className="flex gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-slate-950 to-slate-700 text-white shadow-xl"><Icon size={23}/></div><div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-red-600">{step.eyebrow}</p><h2 className="mt-1 text-xl font-black">{step.title}</h2></div>{profile?.role === "admin" && <div className="flex gap-1"><button onClick={()=>openEdit(step)} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"><Edit3 size={16}/></button><button onClick={()=>remove(step.id)} className="rounded-xl p-2 text-red-500 hover:bg-red-50"><Trash2 size={16}/></button></div>}</div>
            <p className="mt-2 text-sm leading-6 text-slate-500">{step.body}</p>
            {step.media_url && <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200"><iframe title={step.title} src={step.media_url} className="aspect-video w-full" allowFullScreen /></div>}
            <button onClick={()=>copy(step.script)} className="mt-4 flex w-full items-start justify-between gap-4 rounded-2xl bg-slate-50 p-4 text-left text-sm leading-7 text-slate-700 transition hover:bg-red-50"><span>{step.script}</span>{copied===step.script?<Check size={17} className="mt-1 shrink-0 text-emerald-600"/>:<Copy size={17} className="mt-1 shrink-0 text-slate-400"/>}</button>
          </div></div>
        </motion.article>;
      })}</section>
      <aside className="surface sticky top-5 h-fit rounded-[1.8rem] p-6"><p className="text-[10px] font-black uppercase tracking-[.18em] text-violet-600">Comment studio</p><h2 className="mt-2 text-2xl font-black">Start with something real.</h2><p className="mt-2 text-sm leading-6 text-slate-500">Choose a starting point, then rewrite it around the actual post.</p><div className="mt-5 space-y-2">{comments.map(comment=><button key={comment} onClick={()=>copy(comment)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-left text-sm text-slate-700 transition hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-50"><span>{comment}</span><Copy size={15} className="shrink-0 text-slate-400"/></button>)}</div></aside>
    </div>

    <Modal open={!!editing} onClose={()=>setEditing(null)} title={editing === "new" ? "Add playbook section" : "Edit playbook section"}>
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Timing label" value={form.eyebrow} onChange={value=>setForm({...form,eyebrow:value})}/><div><label className="text-sm font-black">Icon</label><select value={form.icon_name} onChange={e=>setForm({...form,icon_name:e.target.value})} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3">{Object.keys(icons).map(name=><option key={name}>{name}</option>)}</select></div></div>
        <Field label="Section title" value={form.title} onChange={value=>setForm({...form,title:value})}/>
        <Area label="Instructions" value={form.body} onChange={value=>setForm({...form,body:value})}/>
        <Area label="Script" value={form.script} onChange={value=>setForm({...form,script:value})}/>
        <Field label="Optional video or embed URL" value={form.media_url} onChange={value=>setForm({...form,media_url:value})} required={false}/>
        <div className="grid gap-2 sm:grid-cols-2"><button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 font-black text-white"><Save size={17}/>{busy?"Saving...":"Save section"}</button><button type="button" onClick={()=>setEditing(null)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 font-black"><X size={17}/>Cancel</button></div>
      </form>
    </Modal>
  </div>;
}
function Field({label,value,onChange,required=true}){return <div><label className="text-sm font-black">{label}</label><input required={required} value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-red-400"/></div>}
function Area({label,value,onChange}){return <div><label className="text-sm font-black">{label}</label><textarea required rows="4" value={value} onChange={e=>onChange(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 p-4 outline-none focus:border-red-400"/></div>}
