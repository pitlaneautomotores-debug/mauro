"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";

type Mode = "signin" | "signup" | "reset" | "update";
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const recoveryRequested = params.get("recovery") === "1";
    const recoveryError = params.get("recovery_error");
    if (recoveryError) setMessage(recoveryError === "missing_code" ? "El enlace llegó sin código de recuperación. Revisá la URL de redirección y la plantilla de correo en Supabase." : "El enlace de recuperación venció o no es válido. Solicitá uno nuevo.");
    if (recoveryRequested) {
      setMode("update");
      setUnlocked(false);
      setReady(true);
    } else {
      supabase.auth.getSession().then(({ data }) => {
        if (active) { setUnlocked(Boolean(data.session)); setReady(true); }
      });
    }
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY") { setMode("update"); setUnlocked(false); }
      else if (event === "INITIAL_SESSION" && new URLSearchParams(window.location.search).get("recovery") === "1") {
        setMode("update"); setUnlocked(false);
      } else setUnlocked(Boolean(session));
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      if (mode === "signin") {
        if (username.trim().toUpperCase() !== "ADMIN PITLANE") throw new Error("Usuario incorrecto.");
        const { error } = await supabase.auth.signInWithPassword({ email: "pitlaneautomotores@gmail.com", password });
        if (error) throw error;
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) setMessage("Revisá tu correo para confirmar la cuenta. Después volvé e iniciá sesión.");
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: "https://mauro-personal.vercel.app/auth/callback" });
        if (error) throw error;
        setMessage("Si el correo está registrado, vas a recibir un enlace para restablecer la contraseña.");
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Contraseña actualizada.");
        setMode("signin"); setPassword("");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo completar el acceso.");
    } finally { setBusy(false); }
  }

  if (!ready) return <div className="auth-loading">Cargando tu espacio personal…</div>;
  if (unlocked) return <>{children}</>;
  const title = mode === "signin" ? "Ingresá a tu espacio." : mode === "signup" ? "Crear cuenta." : mode === "reset" ? "Recuperar acceso." : "Nueva contraseña.";
  return <main className="auth-screen"><div className="auth-box">
    <div className="brand-name">MAURO<span style={{ color: "#b8ad98" }}>.</span></div>
    <div className="brand-sub">SISTEMA PERSONAL</div>
    <h1>{title}</h1>
    <p>Acceso privado a tus proyectos, registros y conversaciones.</p>
    <form onSubmit={submit}>
      {mode === "signin" && <input type="text" required autoFocus value={username} onChange={e => setUsername(e.target.value)} placeholder="Usuario" autoComplete="username" />}
      {(mode === "signup" || mode === "reset") && <input type="email" required autoFocus value={email} onChange={e => setEmail(e.target.value)} placeholder="Correo electrónico" autoComplete="email" />}
      {mode !== "reset" && <input type="password" required minLength={mode === "signin" ? 1 : 8} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "update" ? "Nueva contraseña" : "Contraseña"} autoComplete={mode === "signin" ? "current-password" : "new-password"} />}
      <button className="primary" type="submit" disabled={busy}>{busy ? "Procesando…" : mode === "signin" ? "Ingresar" : mode === "signup" ? "Crear cuenta" : mode === "reset" ? "Enviar enlace" : "Guardar contraseña"}</button>
    </form>
    {message && <div className="auth-message">{message}</div>}
    <div className="auth-links">
      {mode !== "signin" && <button onClick={() => {setMode("signin");setMessage("");setUsername("");}}>Volver a ingresar</button>}
      {mode === "signin" && <><button onClick={() => {setMode("reset");setMessage("");}}>Olvidé mi contraseña</button><button onClick={() => {setMode("signup");setMessage("");}}>Crear una cuenta</button></>}
    </div>
  </div></main>;
}
