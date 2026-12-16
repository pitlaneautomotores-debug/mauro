"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";

export default function ChangePasswordPage() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
      setChecking(false);
    });
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (password.length < 8) { setMessage("La contraseña debe tener al menos 8 caracteres."); return; }
    if (password !== confirmation) { setMessage("Las contraseñas no coinciden."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(error.message);
    else {
      setMessage("Contraseña actualizada correctamente. Usá esta misma contraseña en iPhone, iPad y Mac.");
      setPassword("");
      setConfirmation("");
    }
  }

  const field: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: 14, borderRadius: 12, border: "1px solid #333", background: "#191919", color: "#fff", fontSize: 15 };
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#090909", color: "#f4f0e8", padding: 24, fontFamily: "Arial,sans-serif" }}>
    <section style={{ width: "100%", maxWidth: 420, border: "1px solid #292929", borderRadius: 20, padding: 28, background: "#111" }}>
      <div style={{ fontSize: 12, letterSpacing: 4, color: "#b8ad98" }}>MAURO OS</div>
      <h1 style={{ fontSize: 27, fontWeight: 500, margin: "18px 0 8px" }}>Cambiar contraseña</h1>
      {checking ? <p style={{ color: "#aaa" }}>Verificando sesión…</p> : !authenticated ?
        <p style={{ color: "#e8b6a8", lineHeight: 1.5 }}>No hay una sesión abierta en este dispositivo. Abrí esta página desde el iPhone donde ya podés entrar a Mauro OS.</p> :
        <>
          <p style={{ color: "#aaa", fontSize: 14, lineHeight: 1.5 }}>Estás usando una sesión autenticada. Definí tu nueva contraseña.</p>
          <form onSubmit={submit} style={{ display: "grid", gap: 12, marginTop: 24 }}>
            <input required minLength={8} maxLength={128} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Nueva contraseña" autoComplete="new-password" style={field} />
            <input required minLength={8} maxLength={128} type="password" value={confirmation} onChange={e => setConfirmation(e.target.value)} placeholder="Repetir contraseña" autoComplete="new-password" style={field} />
            <button disabled={busy} style={{ padding: 15, border: 0, borderRadius: 12, background: "#d6c9b2", color: "#171717", fontWeight: 700, opacity: busy ? 0.6 : 1 }}>{busy ? "Actualizando…" : "Guardar contraseña"}</button>
          </form>
        </>
      }
      {message && <p role="status" style={{ marginTop: 18, fontSize: 14, lineHeight: 1.5, color: message.includes("correctamente") ? "#a6d6a0" : "#e8b6a8" }}>{message}</p>}
    </section>
  </main>;
}
