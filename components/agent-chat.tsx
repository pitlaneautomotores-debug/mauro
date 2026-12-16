"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, Sparkles } from "lucide-react";

type Message = { id: string; role: "user" | "assistant"; content: string; created_at: string };

export default function AgentChat() {
  const [threadId, setThreadId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/agent/chat").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo abrir el agente.");
      if (active) { setThreadId(data.thread.id); setMessages(data.messages ?? []); }
    }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, sending]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !threadId || sending) return;
    setDraft("");
    setError("");
    setSending(true);
    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId, content }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo enviar el mensaje.");
      setMessages(current => [...current, data.userMessage, data.assistantMessage]);
    } catch (e) {
      setDraft(content);
      setError(e instanceof Error ? e.message : "Ocurrió un error.");
    } finally { setSending(false); }
  }

  return <section className="agent-workspace">
    <div className="agent-chat-head">
      <div className="agent-mark"><Sparkles size={16}/></div>
      <div><div className="panel-title">Mauro · Dirección estratégica</div><div className="small-muted">Contexto, criterio y ejecución</div></div>
      <span className="agent-live"><i/> CONECTADO</span>
    </div>
    <div className="agent-chat-body">
      {loading ? <div className="agent-empty">Preparando tu contexto…</div> : messages.length === 0 ? <div className="agent-intro">
        <div className="agent-intro-kicker">PUNTO DE PARTIDA</div>
        <h2>¿Qué decisión tenemos que resolver?</h2>
        <p>Voy a usar tus proyectos, tareas, objetivos, registros y memoria guardada para responder con contexto.</p>
      </div> : messages.map(message => <div className={"chat-message " + (message.role === "user" ? "from-user" : "from-agent")} key={message.id}>
        <div className="chat-role">{message.role === "user" ? "MAURO" : "AGENTE"}</div>
        <div className="chat-content">{message.content}</div>
      </div>)}
      {sending && <div className="chat-message from-agent"><div className="chat-role">AGENTE</div><div className="chat-thinking"><LoaderCircle size={14}/> Pensando con tu contexto…</div></div>}
      <div ref={bottomRef}/>
    </div>
    {error && <div className="agent-error">{error}</div>}
    <form className="agent-composer" onSubmit={send}>
      <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(e as unknown as FormEvent); } }} placeholder="Escribile al agente…" rows={2} disabled={loading || sending || !threadId}/>
      <button type="submit" disabled={!draft.trim() || sending || loading || !threadId} aria-label="Enviar mensaje"><ArrowUp size={17}/></button>
    </form>
    <div className="agent-chat-note">Las conversaciones se guardan en tu espacio personal.</div>
  </section>;
}
