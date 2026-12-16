"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import type { Session } from "@supabase/supabase-js";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [session,setSession]=useState<Session|null>(null);
  const [ready,setReady]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true)});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);
  const signIn=async()=>{
    if(!email.trim()||!password)return;
    setBusy(true);setMessage("");
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    setBusy(false);
    setMessage(error?"No se pudo iniciar sesión. Revisá el correo y la contraseña.":"");
  };
  if(!ready)return <div className="auth-loading">Cargando tu espacio personal…</div>;
  if(!session)return <main className="auth-screen"><div className="auth-box"><div className="brand-name">MAURO<span style={{color:"#b8ad98"}}>.</span></div><div className="brand-sub">SISTEMA PERSONAL</div><h1>Tu espacio empieza acá.</h1><p>Ingresá con tu correo y contraseña.</p><form onSubmit={e=>{e.preventDefault();void signIn()}}><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Tu correo electrónico" autoComplete="username"/><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Contraseña" autoComplete="current-password"/><button className="primary" disabled={busy}>{busy?"Ingresando…":"Ingresar"}</button></form>{message&&<div className="auth-message">{message}</div>}</div></main>;
  return <>{children}</>;
}
