"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { ArrowUpRight, BellRing, BookOpen, CalendarDays, Check, ChevronRight, CircleDollarSign, Compass, FolderKanban, HeartPulse, LayoutDashboard, Plus, Sparkles, Target, TrendingUp } from "lucide-react";
import AgentChat from "@/components/agent-chat";
import ActivationCenter from "@/components/activation-center";

type Task = { id:string; taskId:string; title:string; area:string; priority:"Alta"|"Normal"; done:boolean; permanent:boolean };
type Project = { id:string; name:string; status:string; description:string; next:string };
const initialTasks:Task[]=[];
type TaskOccurrenceRow = {
  id: string;
  task_id: string;
  status: string;
  tasks: { title: string; priority: string; project_id: string | null; projects: { name: string } | null } | null;
};
const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Tucuman", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
let clickAudioContext: AudioContext | null = null;
function playButtonClick() {
  try {
    const AudioContextConstructor = window.AudioContext;
    clickAudioContext ??= new AudioContextConstructor();
    const context = clickAudioContext;
    if (context.state === "suspended") void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(1150, now);
    oscillator.frequency.exponentialRampToValueAtTime(760, now + 0.028);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.04);
  } catch {
    // Audio is optional; never interrupt the interface if the browser blocks it.
  }
}
function handleButtonClickCapture(event: React.MouseEvent<HTMLDivElement>) {
  const target = event.target;
  if (target instanceof Element && target.closest("button")) playButtonClick();
}
const initialProjects:Project[]=[];
const navItems=[["Hoy",LayoutDashboard],["Proyectos",FolderKanban],["Objetivos",Target],["Aprendizaje",BookOpen],["Finanzas",CircleDollarSign],["Bienestar",HeartPulse],["Evolución",TrendingUp],["Activación",BellRing],["Agente",Sparkles]] as const;
export default function Home(){
const [section,setSection]=useState("Hoy");
const [tasks,setTasks]=useState<Task[]>(initialTasks);
const [userId,setUserId]=useState<string|null>(null);
const [loadingTasks,setLoadingTasks]=useState(true);
const [projects,setProjects]=useState<Project[]>(initialProjects);
const [newTask,setNewTask]=useState("");
const [toast,setToast]=useState("");
const loadTasks=useCallback(async(uid:string)=>{setLoadingTasks(true);const {data,error}=await supabase.from("task_occurrences").select("id,task_id,status,tasks(title,priority,project_id,projects(name))").eq("user_id",uid).eq("scheduled_for",todayKey()).order("created_at");if(error){setToast("No se pudo cargar la agenda.");setLoadingTasks(false);return;}const rows=(data??[]) as unknown as TaskOccurrenceRow[];setTasks(rows.map((row)=>({id:row.id,taskId:row.task_id,title:row.tasks?.title??"Tarea",area:row.tasks?.projects?.name??"General",priority:row.tasks?.priority==="high"||row.tasks?.priority==="critical"?"Alta":"Normal",done:row.status==="completed",permanent:false})));setLoadingTasks(false);},[]);
const loadProjects=useCallback(async(uid:string)=>{const {data,error}=await supabase.from("projects").select("id,name,status,description,objective,priority").eq("user_id",uid).order("priority",{ascending:false});if(error){setToast("No se pudieron cargar los proyectos.");return;}setProjects((data??[]).map((p)=>({id:p.id,name:p.name,status:p.status==="active"?"Activo":p.status==="evaluating"?"En evaluación":p.status==="paused"?"En pausa":p.status==="completed"?"Completado":"Cancelado",description:p.description??"",next:p.objective??"Sin próximo objetivo registrado."})));},[]);
useEffect(()=>{let active=true;supabase.auth.getUser().then(({data})=>{if(active&&data.user){setUserId(data.user.id);void loadTasks(data.user.id);void loadProjects(data.user.id);}else if(active)setLoadingTasks(false);});return()=>{active=false;};},[loadTasks,loadProjects]);
useEffect(()=>{if(!userId)return;const refresh=()=>{void loadTasks(userId);void loadProjects(userId);};window.addEventListener("mauro-data-updated",refresh);return()=>window.removeEventListener("mauro-data-updated",refresh);},[userId,loadTasks,loadProjects]);
useEffect(()=>{const activation=new URLSearchParams(window.location.search).get("activation");if(activation)setSection("Activación");},[]);
const done=tasks.filter(t=>t.done).length;
const active=tasks.filter(t=>!t.done);
const pct=tasks.length?Math.round(done/tasks.length*100):0;
const addTask=async()=>{const title=newTask.trim();if(!title||!userId)return;const {data:task,error}=await supabase.from("tasks").insert({user_id:userId,title,priority:"normal",status:"active",due_date:todayKey(),created_by:"user"}).select("id").single();if(error||!task){setToast("No se pudo guardar la tarea.");return;}const {data:occ,error:occError}=await supabase.from("task_occurrences").insert({user_id:userId,task_id:task.id,scheduled_for:todayKey(),status:"pending"}).select("id").single();if(occError||!occ){setToast("La tarea se creó, pero no se pudo agregar a la agenda.");return;}setTasks(prev=>[...prev,{id:occ.id,taskId:task.id,title,area:"General",priority:"Normal",done:false,permanent:false}]);setNewTask("");setToast("Tarea guardada.");};
const toggle=async(id:string)=>{const task=tasks.find(t=>t.id===id);if(!task)return;const nextDone=!task.done;const {error}=await supabase.from("task_occurrences").update({status:nextDone?"completed":"pending",completed_at:nextDone?new Date().toISOString():null}).eq("id",id).eq("user_id",userId);if(!error)setTasks(prev=>prev.map(t=>t.id===id?{...t,done:nextDone}:t));};
const today=new Intl.DateTimeFormat("es-AR",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
const heading:Record<string,[string,string]>={"Hoy":["Tu día, con dirección.","Lo importante primero. Lo demás, después."],"Proyectos":["Proyectos activos.","Cada iniciativa tiene un objetivo, un plan y seguimiento."],"Objetivos":["Dirección y resultados.","Metas concretas, plazos realistas y revisión continua."],"Aprendizaje":["Aprender para aplicar.","Conocimiento seleccionado según tus proyectos y decisiones."],"Finanzas":["Tu situación financiera.","Ingresos, gastos, capital disponible y decisiones."],"Bienestar":["Energía y continuidad.","Entrenamiento, descanso y hábitos sostenibles."],"Evolución":["Tu historial.","Decisiones, avances y resultados acumulados."],"Agente":["Dirección estratégica.","Un agente que evalúa prioridades y convierte oportunidades en planes."],"Activación":["Estar al tanto de lo importante.","Avisos con contexto para recuperar el foco y ejecutar a tiempo."]};
const [title,subtitle]=heading[section];
return <div className="shell" onClickCapture={handleButtonClickCapture}>
<aside className="sidebar"><div className="brand"><div className="brand-name">MAURO<span style={{color:"#b8ad98"}}>.</span></div><div className="brand-sub">SISTEMA PERSONAL</div></div><div><div className="nav-label">ESPACIOS</div><nav className="nav">{navItems.map(([label,Icon])=><button key={label} className={section===label?"active":""} onClick={()=>setSection(label)}><Icon size={16}/>{label}</button>)}</nav></div><div className="sidebar-foot">Un sistema para administrar tu tiempo, tus proyectos y tu evolución.<br/><span style={{color:"#55555c"}}>Versión inicial · 0.1</span></div></aside>
<main className="main"><div className="topline"><div className="eyebrow">ESPACIO PERSONAL / {section.toUpperCase()}</div><div className="date">{today}</div></div>
<div className="welcome"><div><h1>{title}</h1><div className="subhead">{subtitle}</div></div>{section==="Hoy"&&<button className="primary" onClick={()=>document.getElementById("new-task")?.focus()}><Plus size={14} style={{verticalAlign:"middle",marginRight:5}}/>Nueva tarea</button>}</div>
{section==="Hoy"&&<><div className="stats"><div className="stat"><div className="stat-num">{active.length}</div><div className="stat-label">Pendientes de hoy</div></div><div className="stat"><div className="stat-num">{done}/{tasks.length}</div><div className="stat-label">Tareas cumplidas</div></div><div className="stat"><div className="stat-num">{pct}%</div><div className="stat-label">Avance diario</div></div></div>
<div className="grid-main"><div className="stack"><section className="panel"><div className="panel-head"><div className="panel-title">Agenda de hoy</div><span className="small-muted">{tasks.length} tareas</span></div><div className="task-list">{loadingTasks?<div className="small-muted" style={{padding:18}}>Cargando agenda…</div>:tasks.map(t=><div className={"task "+(t.done?"done":"")} key={t.id}><button className={"check "+(t.done?"done":"")} onClick={()=>toggle(t.id)} aria-label={t.done?"Marcar pendiente":"Completar tarea"}>{t.done&&<Check size={12}/>}</button><div><div className="task-title">{!t.done&&t.priority==="Alta"&&<span className="priority"/>}{t.title}</div><div className="task-meta">{t.area}{t.permanent?" · Proyecto continuo":""}</div></div><div className="task-right">{t.done?"Cumplida":"Pendiente"}</div></div>)}</div><div className="progress"><span style={{width:pct+"%"}}/></div><div className="input-row"><input id="new-task" value={newTask} onChange={e=>setNewTask(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="Agregar una tarea..." /><button className="primary" onClick={addTask}>Agregar</button></div>{toast&&<div className="toast">{toast}</div>}</section>
<section className="panel"><div className="panel-head"><div className="panel-title">Proyectos en marcha</div><button onClick={()=>setSection("Proyectos")} style={{background:"none",border:0,color:"#aaa",fontSize:11}}>Ver todos <ChevronRight size={12} style={{verticalAlign:"middle"}}/></button></div>{projects.length===0?<div className="small-muted" style={{padding:"14px 0"}}>Todavía no hay proyectos registrados.</div>:projects.map(p=><div className="project" key={p.id}><div className="project-top"><div className="project-name">{p.name}</div><span className="tag">{p.status}</span></div><div className="project-desc">{p.description}</div><div className="project-bottom"><span>Próximo foco</span><span>{p.next}</span></div></div>)}</section></div>
<div className="stack"><section className="panel activation-shortcut"><div className="panel-head"><div className="panel-title">Ponerme al tanto</div><BellRing size={16} color="#cfc5b1"/></div><div className="small-muted" style={{lineHeight:1.65}}>Recordatorios concretos sobre prioridades, tareas y decisiones. Sin frases vacías ni notificaciones por llenar.</div><button onClick={()=>setSection("Activación")} style={{background:"none",border:0,color:"#e2d9c7",fontSize:11,marginTop:14}}>Configurar activación <ArrowUpRight size={13} style={{verticalAlign:"middle"}}/></button></section><section className="panel agent-card"><div className="panel-head"><div className="agent-mark">M</div><span className="small-muted">AGENTE ESTRATÉGICO</span></div><div className="agent-message">“No vamos a llenar el día de tareas por llenar. Vamos a evaluar qué puede producir un resultado real y decidir dónde conviene poner tu tiempo.”</div><div className="agent-foot"><span>Modo de dirección · Tutor estratégico</span><button onClick={()=>setSection("Agente")} style={{background:"none",border:0,color:"#e2d9c7",fontSize:11}}>Abrir agente <ArrowUpRight size={13} style={{verticalAlign:"middle"}}/></button></div></section>
<section className="panel"><div className="panel-head"><div className="panel-title">Criterio del día</div><Compass size={16} color="#aaa"/></div><div style={{font:"600 13px/1.55 Manrope",marginBottom:8}}>Primero caja. Después expansión.</div><div className="small-muted" style={{lineHeight:1.6}}>Pitlane conserva la prioridad comercial. La tienda online se valida en paralelo, sin comprometer capital antes de conocer los números.</div></section>
<section className="panel"><div className="panel-head"><div className="panel-title">Revisión diaria</div><CalendarDays size={16} color="#aaa"/></div><div className="small-muted" style={{lineHeight:1.7}}>Al cierre del día: qué se cumplió, qué quedó pendiente, qué resultado produjo y qué cambia para mañana.</div></section></div></div></>}
{section==="Proyectos"&&<div className="section-grid">{projects.length===0?<div className="section-tile"><p>No hay proyectos registrados todavía.</p></div>:projects.map(p=><div className="section-tile" key={p.id}><div className="panel-head"><h3>{p.name}</h3><span className="tag">{p.status}</span></div><p>{p.description}</p><p style={{marginTop:14,color:"#d2c8b5"}}>Siguiente foco: {p.next}</p></div>)}</div>}
{section==="Objetivos"&&<div className="section-grid"><div className="section-tile"><h3>Independencia económica</h3><p>Construir ingresos propios, controlar el capital y desarrollar fuentes sostenibles.</p></div><div className="section-tile"><h3>Desarrollar Pitlane</h3><p>Convertir la actividad comercial en un negocio operativo con operaciones reales.</p></div><div className="section-tile"><h3>Independencia personal</h3><p>Preparar las condiciones económicas y prácticas para sostener un espacio propio.</p></div><div className="section-tile"><h3>Desarrollo personal</h3><p>Entrenamiento, aprendizaje, criterio y hábitos sostenibles.</p></div></div>}
{section==="Aprendizaje"&&<div className="section-grid"><div className="section-tile"><h3>Ventas y negociación</h3><p>Aprendizaje aplicado a captación, seguimiento, objeciones y cierre.</p></div><div className="section-tile"><h3>Negocios y comercio digital</h3><p>Modelos comerciales, validación de demanda, proveedores y márgenes.</p></div><div className="section-tile"><h3>Finanzas y economía</h3><p>Conceptos, actualidad económica y toma de decisiones fundamentadas.</p></div><div className="section-tile"><h3>Biblioteca de conocimiento</h3><p>Material seleccionado, notas, ideas y aprendizajes que se convierten en acciones.</p></div></div>}
{section==="Finanzas"&&<div className="section-grid"><div className="section-tile"><h3>Capital disponible</h3><p>Registro de caja, saldos y liquidez. Se conectará a datos reales cuando configuremos el módulo.</p></div><div className="section-tile"><h3>Ingresos y gastos</h3><p>Flujo mensual, costos de proyectos y evolución del patrimonio.</p></div><div className="section-tile"><h3>Actualidad</h3><p>Seguimiento de economía argentina, tipo de cambio, tasas y mercados con fuentes verificadas.</p></div><div className="section-tile"><h3>Formación financiera</h3><p>Plan de estudio progresivo con ejercicios y aplicación práctica.</p></div></div>}
{section==="Bienestar"&&<div className="section-grid"><div className="section-tile"><h3>Entrenamiento</h3><p>Rutina, progresión, cargas y continuidad.</p></div><div className="section-tile"><h3>Hábitos y descanso</h3><p>Seguimiento de hábitos y recuperación sin convertir el sistema en una carga.</p></div></div>}
{section==="Evolución"&&<div className="panel"><div className="panel-title">Actividad registrada</div><p className="small-muted" style={{lineHeight:1.7,marginTop:12}}>El historial acumulativo se habilitará con la base de datos. Las tareas completadas deberán conservar fecha, proyecto, resultado y cambios de prioridad; no se borrarán al cerrar el día.</p></div>}
{section==="Activación"&&<ActivationCenter/>}{section==="Agente"&&<AgentChat/>}</main><nav className="mobile-nav">{[...navItems.slice(0,4),navItems[7],navItems[8]].map(([label,Icon])=><button key={label} className={section===label?"active":""} onClick={()=>setSection(label)}><Icon/>{label}</button>)}</nav></div>;
}
