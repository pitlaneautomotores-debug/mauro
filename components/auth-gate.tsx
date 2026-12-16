"use client";
import { useEffect, useState } from "react";

const TEST_PASSWORD = "12345";
const ACCESS_KEY = "mauro_personal_test_access";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setUnlocked(sessionStorage.getItem(ACCESS_KEY) === "ok");
    setReady(true);
  }, []);

  const signIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== TEST_PASSWORD) {
      setMessage("Contraseña incorrecta.");
      return;
    }
    sessionStorage.setItem(ACCESS_KEY, "ok");
    setUnlocked(true);
  };

  if (!ready) return <div className="auth-loading">Cargando tu espacio personal…</div>;
  if (!unlocked) return (
    <main className="auth-screen">
      <div className="auth-box">
        <div className="brand-name">MAURO<span style={{ color: "#b8ad98" }}>.</span></div>
        <div className="brand-sub">SISTEMA PERSONAL</div>
        <h1>Tu espacio empieza acá.</h1>
        <p>Ingresá tu contraseña para continuar.</p>
        <form onSubmit={signIn}>
          <input type="password" required autoFocus value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Contraseña" autoComplete="current-password" />
          <button className="primary" type="submit">Ingresar</button>
        </form>
        {message && <div className="auth-message">{message}</div>}
      </div>
    </main>
  );
  return <>{children}</>;
}
