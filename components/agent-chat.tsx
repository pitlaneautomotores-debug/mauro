"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, Mic, MicOff, Sparkles } from "lucide-react";

type Message = { id: string; role: "user" | "assistant"; content: string; created_at: string };
type SpeechResult = { isFinal: boolean; 0: { transcript: string } };
type SpeechEvent = { resultIndex: number; results: ArrayLike<SpeechResult> };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export default function AgentChat() {
  const [threadId, setThreadId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const draftBeforeDictation = useRef("");

  useEffect(() => {
    let active = true;
    fetch("/api/agent/chat").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo abrir el agente.");
      if (active) { setThreadId(data.thread.id); setMessages(data.messages ?? []); window.dispatchEvent(new Event("mauro-data-updated")); }
    }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; recognitionRef.current?.stop(); };
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, sending]);

  function toggleDictation() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Este navegador no ofrece dictado integrado. Podés usar el micrófono del teclado de Apple.");
      return;
    }
    setError("");
    const recognition = new SpeechRecognition();
    recognition.lang = "es-AR";
    recognition.continuous = true;
    recognition.interimResults = true;
    draftBeforeDictation.current = draft.trim() ? draft.trim() + " " : "";
    recognition.onresult = event => {
      let finalText = "";
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index];
        if (result.isFinal) finalText += result[0].transcript;
        else interimText += result[0].transcript;
      }
      setDraft(draftBeforeDictation.current + finalText + (interimText ? " " + interimText : ""));
    };
    recognition.onerror = event => {
      if (event.error !== "aborted" && event.error !== "no-speech") setError("No se pudo iniciar el dictado. Revisá el permiso del micrófono.");
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setError("No se pudo iniciar el dictado. Probá nuevamente.");
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !threadId || sending) return;
    recognitionRef.current?.stop();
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
      window.dispatchEvent(new Event("mauro-data-updated"));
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
      <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(e as unknown as FormEvent); }
        if (e.key === "Escape" && listening) recognitionRef.current?.stop();
      }} placeholder="Escribile o dictale al agente…" rows={2} disabled={loading || sending || !threadId}/>
      <button className={"agent-mic " + (listening ? "is-listening" : "")} type="button" onClick={toggleDictation} disabled={loading || sending} aria-label={listening ? "Detener dictado" : "Iniciar dictado"} title={listening ? "Detener dictado" : "Dictar en español"}>
        {listening ? <MicOff size={19}/> : <Mic size={19}/>}
      </button>
      <button type="submit" disabled={!draft.trim() || sending || loading || !threadId} aria-label="Enviar mensaje" title="Enviar mensaje"><ArrowUp size={17}/></button>
    </form>
    <div className="agent-chat-note">{listening ? "ESCUCHANDO · ESPAÑOL (ARGENTINA)" : "Dictado en español · Enter para enviar · Shift + Enter para nueva línea"}</div>
  </section>;
}
