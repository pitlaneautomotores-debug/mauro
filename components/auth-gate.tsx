"use client";
import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import type { Session } from "@supabase/supabase-js";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [session,setSession]=useState<Session|null>(null);
  const [ready,setReady]=useState(false);
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true)});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);
  const sendLink=async()=>{
    if(!email.trim())return;
    setBusy(true);setMessage("");
    const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:window.location.origin+"/auth/callback"}});
    setBusy(false);
    setMessage(error?error.message:"Te enviamos un enlace de acceso. Revisá tu correo.");
  };
  if(!ready)return <div className="auth-loading">Cargando tu espacio personal…</div>;
  if(!session)return <main className="auth-screen"><div className="auth-box"><div className="brand-name">MAURO<span style={{color:"#b8ad98"}}>.</span></div><div className="brand-sub">SISTEMA PERSONAL</div><h1>Tu espacio empieza acá.</h1><p>Ingresá con tu correo. Te vamos a enviar un enlace seguro para acceder.</p><form onSubmit={e=>{e.preventDefault();void sendLink()}}><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Tu correo electrónico"/><button className="primary" disabled={busy}>{busy?"Enviando…":"Enviar enlace de acceso"}</button></form>{message&&<div className="auth-message">{message}</div>}</div></main>;
  return <>{children}</>;
}
