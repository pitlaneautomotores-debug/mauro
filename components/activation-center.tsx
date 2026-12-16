"use client";
import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, Clock3, Moon, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase-browser";

const TIMEZONE = "America/Argentina/Tucuman";
function localDate() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(new Date());
  const v = Object.fromEntries(p.map(x => [x.type,x.value]));
  return v.year + "-" + v.month + "-" + v.day;
}
function base64ToBytes(value: string) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
}
export default function ActivationCenter() {
  const [userId,setUserId] = useState("");
  const [time,setTime] = useState("07:00");
  const [interval,setInterval] = useState(15);
  const [count,setCount] = useState(3);
  const [enabled,setEnabled] = useState(false);
  const [focusEnabled,setFocusEnabled] = useState(false);
  const [focusTimeOne,setFocusTimeOne] = useState("10:00");
  const [focusTimeTwo,setFocusTimeTwo] = useState("16:00");
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [permission,setPermission] = useState<NotificationPermission>("default");
  const [hasSubscription,setHasSubscription] = useState(false);
  const [testing,setTesting] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");

  useEffect(() => {
    let active = true;
    if ("Notification" in window) setPermission(Notification.permission);
    supabase.auth.getUser().then(async ({data}) => {
      if (!data.user) { if(active){setError("Iniciá sesión para configurar tus avisos.");setLoading(false);} return; }
      const uid = data.user.id;
      const [{data:row},{data:subscription}] = await Promise.all([
        supabase.from("wakeup_schedules").select("id,enabled,wake_time,repeat_interval_minutes,repeat_count,last_confirmed_date,focus_enabled,focus_times").eq("user_id",uid).maybeSingle(),
        supabase.from("push_subscriptions").select("id").eq("user_id",uid).limit(1).maybeSingle(),
      ]);
      if (!active) return;
      setHasSubscription(Boolean(subscription));
      setUserId(uid);
      if (row) { setTime(String(row.wake_time).slice(0,5));setInterval(row.repeat_interval_minutes);setCount(row.repeat_count);setEnabled(row.enabled);setFocusEnabled(row.focus_enabled);if(row.focus_times?.[0])setFocusTimeOne(String(row.focus_times[0]).slice(0,5));if(row.focus_times?.[1])setFocusTimeTwo(String(row.focus_times[1]).slice(0,5)); }
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function enable() {
    setBusy(true);setError("");setMessage("");
    try {
      const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent);
      const isInstalled = window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      if (isAppleMobile && !isInstalled) throw new Error("En iPhone/iPad, primero agregá Mauro a Inicio desde Safari (Compartir → Agregar a pantalla de inicio) y abrí la app desde ese ícono. iOS solo habilita push para la web app instalada.");
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) throw new Error("Este navegador no admite notificaciones push. Abrí Mauro desde un navegador compatible.");
      const granted = await Notification.requestPermission();
      setPermission(granted);
      if (granted !== "granted") throw new Error("No se concedió permiso para notificaciones.");
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const keyResponse = await fetch("https://yemtnvupggewxtcyjtfc.supabase.co/functions/v1/mauro-push-dispatch", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"public-key"})});
      const keyData = await keyResponse.json();
      if (!keyResponse.ok || !keyData.publicKey) throw new Error("No se pudo obtener la clave de notificaciones.");
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:base64ToBytes(keyData.publicKey)});
      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) throw new Error("El navegador devolvió una suscripción incompleta.");
      const {error:saveError} = await supabase.from("push_subscriptions").upsert({
        user_id:userId,endpoint:json.endpoint,p256dh:json.keys.p256dh,auth_key:json.keys.auth,user_agent:navigator.userAgent,updated_at:new Date().toISOString()
      },{onConflict:"endpoint"});
      if (saveError) throw saveError;
      const {error:scheduleError} = await supabase.from("wakeup_schedules").upsert({
        user_id:userId,enabled:true,wake_time:time+":00",timezone:TIMEZONE,weekdays:[1,2,3,4,5,6,7],
        repeat_interval_minutes:interval,repeat_count:count,focus_enabled:focusEnabled,focus_times:[focusTimeOne+":00",focusTimeTwo+":00"],updated_at:new Date().toISOString()
      },{onConflict:"user_id"});
      if (scheduleError) throw scheduleError;
      setEnabled(true);setHasSubscription(true);setMessage("Dispositivo registrado y horarios guardados. Enviá una prueba para verificar la recepción.");
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo activar el sistema."); }
    finally { setBusy(false); }
  }

  async function saveSettings() {
    setBusy(true);setError("");setMessage("");
    const {error:saveError} = await supabase.from("wakeup_schedules").upsert({
      user_id:userId,enabled,wake_time:time+":00",timezone:TIMEZONE,weekdays:[1,2,3,4,5,6,7],
      repeat_interval_minutes:interval,repeat_count:count,focus_enabled:focusEnabled,focus_times:[focusTimeOne+":00",focusTimeTwo+":00"],updated_at:new Date().toISOString()
    },{onConflict:"user_id"});
    if (saveError) setError(saveError.message); else setMessage("Configuración guardada.");
    setBusy(false);
  }

  async function testPush() {
    setTesting(true);setError("");setMessage("");
    try {
      const {data:{session},error:sessionError} = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) throw new Error("La sesión venció. Volvé a iniciar sesión.");
      const response = await fetch("https://yemtnvupggewxtcyjtfc.supabase.co/functions/v1/mauro-push-dispatch", {
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},
        body:JSON.stringify({action:"test"}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo enviar la notificación de prueba.");
      setMessage("Prueba enviada al dispositivo. Si no aparece, revisá los permisos y el modo de concentración.");
    } catch(e) { setError(e instanceof Error ? e.message : "Falló la prueba push."); }
    finally { setTesting(false); }
  }

  async function confirmWake() {
    setBusy(true);setError("");setMessage("");
    const {error:confirmError} = await supabase.from("wakeup_schedules").update({last_confirmed_date:localDate(),updated_at:new Date().toISOString()}).eq("user_id",userId);
    if (confirmError) setError(confirmError.message); else setMessage("Confirmado. Los avisos restantes de hoy quedan cancelados.");
    setBusy(false);
  }

  async function disable() {
    setBusy(true);
    const {error:disableError} = await supabase.from("wakeup_schedules").update({enabled:false,focus_enabled:false,updated_at:new Date().toISOString()}).eq("user_id",userId);
    if (disableError) setError(disableError.message); else {setEnabled(false);setFocusEnabled(false);setMessage("Avisos pausados.");}
    setBusy(false);
  }

  if (loading) return <section className="panel"><div className="small-muted">Cargando configuración…</div></section>;
  return <div className="activation-layout">
    <section className="panel activation-hero">
      <div className="activation-icon"><BellRing size={18}/></div>
      <div className="eyebrow">CENTRO DE ACTIVACIÓN</div>
      <h2>Ponerte al tanto, no llenarte de ruido.</h2>
      <p>El tutor usa tus objetivos, proyectos y pendientes para que los avisos tengan contexto. La firmeza cambia según la situación; no hay arengas automáticas ni culpa.</p>
      <div className="activation-points"><div><ShieldCheck size={15}/> Mensajes asociados a tu cuenta</div><div><Clock3 size={15}/> Horario local de Tucumán</div><div><Moon size={15}/> La secuencia de despertar se corta al confirmar</div></div>
    </section>
    <section className="panel">
      <div className="panel-head"><div className="panel-title">Despertar y activación</div><span className={"tag "+((enabled||focusEnabled)?"tag-live":"")}>{(enabled||focusEnabled)?"ACTIVO":"PAUSADO"}</span></div>
      <div className="activation-form">
        <label>Hora de inicio<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
        <label>Intervalo entre avisos<select value={interval} onChange={e=>setInterval(Number(e.target.value))}><option value={15}>Cada 15 minutos</option><option value={20}>Cada 20 minutos</option><option value={30}>Cada 30 minutos</option></select></label>
        <label>Repeticiones después del primer aviso<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[0,1,2,3,4,5].map(n=><option value={n} key={n}>{n}</option>)}</select></label>
      </div>
      <div className="activation-focus">
        <div className="activation-focus-head">
          <div><div className="panel-title">Ponerme pillo durante el día</div><div className="small-muted">Cortes de foco y revisión de prioridades, con contexto de tus pendientes.</div></div>
          <input aria-label="Activar avisos de foco" type="checkbox" checked={focusEnabled} onChange={e=>setFocusEnabled(e.target.checked)}/>
        </div>
        {focusEnabled&&<div className="activation-form activation-focus-times">
          <label>Chequeo de foco<input type="time" value={focusTimeOne} onChange={e=>setFocusTimeOne(e.target.value)}/></label>
          <label>Revisión de tarde<input type="time" value={focusTimeTwo} onChange={e=>setFocusTimeTwo(e.target.value)}/></label>
        </div>}
      </div>
      <div className="activation-summary">Despertar: primer aviso {time}; después, {count} recordatorios cada {interval} minutos. {focusEnabled?("Además, dos cortes de foco a las "+focusTimeOne+" y "+focusTimeTwo+". "):""}Zona horaria: Argentina/Tucumán.</div>
      <div className="activation-actions">
        {!enabled || !hasSubscription ? <button className="primary" onClick={enable} disabled={busy || !userId}>{busy?"Activando…":hasSubscription?"Registrar este dispositivo":"Activar notificaciones"}</button> : <><button className="primary" onClick={saveSettings} disabled={busy}>{busy?"Guardando…":"Guardar cambios"}</button><button className="secondary" onClick={disable} disabled={busy}>Pausar</button></>}
        {hasSubscription&&<button className="secondary" onClick={testPush} disabled={testing||busy}>{testing?"Enviando prueba…":"Enviar notificación de prueba"}</button>}
        {enabled && <button className="secondary" onClick={confirmWake} disabled={busy}><CheckCircle2 size={14}/> Ya estoy arriba</button>}
      </div>
      <div className="small-muted" style={{marginTop:12}}>Permiso del navegador: {permission==="granted"?"concedido":permission==="denied"?"bloqueado":"sin configurar"}. Dispositivo push: {hasSubscription?"registrado":"sin registrar"}.</div>
      {message&&<div className="activation-success">{message}</div>}
      {error&&<div className="agent-error">{error}</div>}
    </section>
    <section className="panel"><div className="panel-title">Avisos con criterio</div><div className="activation-copy">Los mensajes pueden recordarte una tarea concreta, una decisión pendiente o el foco comercial de un proyecto. La meta de USD 3.000 mensuales sirve para orientar prioridades cuando aporta contexto; no se usa como latiguillo. Los avisos se detienen al confirmar que te levantaste.</div></section>
  </div>;
}
