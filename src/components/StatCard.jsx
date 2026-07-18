import { motion } from "framer-motion";
export default function StatCard({label,value,note,icon:Icon,accent="red",delay=0}){
  const tones={red:"from-red-500/16 to-rose-100/30 text-red-600",blue:"from-blue-500/16 to-cyan-100/30 text-blue-600",violet:"from-violet-500/16 to-fuchsia-100/30 text-violet-600",green:"from-emerald-500/16 to-lime-100/30 text-emerald-600"};
  return <motion.article initial={{opacity:0,y:18,scale:.98}} animate={{opacity:1,y:0,scale:1}} transition={{delay,duration:.42}} whileHover={{y:-5}} className="surface lux-border card-hover relative overflow-hidden rounded-[1.6rem] p-5">
    <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl"/>
    <div className="relative flex items-start justify-between">
      <div><p className="text-xs font-black uppercase tracking-[.12em] text-slate-500">{label}</p><p className="mt-2 text-4xl font-black tracking-[-.065em] text-slate-950">{value}</p><p className="mt-2 text-xs text-slate-500">{note}</p></div>
      <div className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${tones[accent]}`}><Icon size={21}/></div>
    </div>
  </motion.article>
}
