import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
const AuthContext=createContext(null);
export function AuthProvider({children}){
  const[session,setSession]=useState(null);const[profile,setProfile]=useState(null);const[loading,setLoading]=useState(true);
  async function loadProfile(id){const{data,error}=await supabase.from("profiles").select("*").eq("id",id).single();if(error){console.error(error);setProfile(null)}else setProfile(data)}
  useEffect(()=>{let live=true;supabase.auth.getSession().then(async({data})=>{if(!live)return;setSession(data.session);if(data.session?.user)await loadProfile(data.session.user.id);setLoading(false)});const{data}=supabase.auth.onAuthStateChange(async(_e,next)=>{setSession(next);if(next?.user)await loadProfile(next.user.id);else setProfile(null);setLoading(false)});return()=>{live=false;data.subscription.unsubscribe()}},[]);
  const value=useMemo(()=>({session,user:session?.user??null,profile,loading,signIn:(email,password)=>supabase.auth.signInWithPassword({email,password}),signOut:()=>supabase.auth.signOut(),refreshProfile:()=>session?.user&&loadProfile(session.user.id)}),[session,profile,loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth outside provider");return value}
