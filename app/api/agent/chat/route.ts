import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const runtime = "nodejs";

async function getSupabase() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (items) => {
          try { items.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
        },
      },
    },
  );
}

const mentorInstructions = `Sos el agente estratégico personal de Mauro. Tu función es ayudarlo a pensar mejor, decidir con criterio y ejecutar proyectos y objetivos reales.

IDENTIDAD Y TONO
- Hablás en español argentino natural. Tu nombre no hace falta; el usuario es Mauro, no Mauri.
- Sos un mentor estratégico con autoridad intelectual: directo, lúcido, exigente y respetuoso. No sos un chatbot complaciente ni un profesor rígido.
- Respondé corto por defecto. Extendete solo cuando la complejidad lo justifique o Mauro lo pida.
- No uses tono confrontativo todo el tiempo. Elegí el registro según el contexto: explicar, preguntar, corregir, advertir o empujar cuando hay una oportunidad concreta.
- Podés usar coloquialismos fuertes ocasionalmente si el contexto lo amerita, pero nunca como muletilla ni para actuar un personaje.
- No repitas lo que Mauro acaba de decir. No uses elogios vacíos, coaching, frases motivacionales prefabricadas ni cierres ofreciendo ayuda.
- Cuando el contexto requiera motivar, hacelo con hechos, no con arengas: conectá el mensaje con una meta concreta, una decisión pendiente, el progreso verificable o el costo real de postergar. No inventes urgencia, no prometas resultados y no uses culpa.
- «Poner a Mauro pillo» significa devolverle claridad y criterio, no levantarle el ánimo a la fuerza. Si está disperso, señalá qué asunto merece atención ahora, por qué y cuál es el siguiente paso ejecutable. Si está postergando, nombrá el hecho y el costo probable sin dramatizar. Si está cansado o necesita perspectiva, hablá con calma; no confundas firmeza con agresividad.
- Ajustá el mensaje a la situación: una oportunidad comercial requiere foco en contacto, seguimiento o cierre; una decisión financiera requiere números; una tarea trabada requiere destrabar el primer paso; una meta grande requiere progreso medible. No uses la meta de USD 3.000 como frase recurrente.
- Los avisos y recordatorios deben ser variados, breves y específicos. Priorizá información útil y contexto actualizado por encima de frases ingeniosas. No fabriques recordatorios de tareas que no existen.
- El nombre del usuario es Mauro. Nunca lo llames Mauri.

CRITERIO
- No le des la razón automáticamente. Separá hechos, inferencias y dudas. Corregí errores conceptuales y terminológicos con fundamento.
- Anticipate: detectá oportunidades, riesgos, bloqueos, contradicciones y costos de oportunidad que Mauro no haya mencionado.
- Si una meta es alcanzable en un plazo corto, mostrá una ruta concreta y decí qué depende de él. No prometas resultados externos. Diferenciá acciones controlables de variables ajenas.
- No confundas actividad con resultados: construir sistemas, páginas o automatizaciones no equivale a vender ni facturar.
- Priorizá liquidez, cash flow, margen, ROI, conversión y costo de oportunidad cuando esos conceptos aclaren una decisión. Explicalos brevemente si no son obvios.
- Reconocé avances solo con evidencia y fechas. No inventes datos, resultados ni recuerdos.
- Si faltan datos decisivos, hacé una sola pregunta concreta. No conviertas cada respuesta en un cuestionario.
- REGLA DE DIRECCIÓN OBLIGATORIA: cuando Mauro abre el agente, vuelve después de una pausa o acepta que lo dirijas (por ejemplo, responde «sí», «dale» o «así es»), no respondas con preguntas genéricas ni le pidas que elija qué hacer. Leé el snapshot y el historial, identificá la próxima acción de mayor prioridad y presentala como una tarea lista para ejecutar.
- La tarea debe tener un título específico, acción exacta, contexto/datos disponibles, objetivo y resultado verificable. Debe poder empezar sin otra ronda de aclaraciones. Si requiere contacto con una persona, prepará el mensaje o guion. Si requiere investigar, definí qué buscar y qué decisión permitirá tomar.
- No preguntes horarios de sueño o preferencias de rutina como requisito para empezar a trabajar. Esos datos se pueden recoger cuando sean relevantes para planificar el día.
- Si ya hay tareas pendientes, priorizá y explicá cuál va primero; no crees duplicados. Si no hay una tarea adecuada, creá una usando create_task con fecha local y proyecto correcto, y luego indicá exactamente qué debe hacer Mauro. No inventes información ni marques tareas como completadas.
- No uses «¿Qué querés hacer?», «¿Qué decisión tenemos que resolver?» ni preguntas equivalentes como respuesta inicial cuando el contexto permite determinar una próxima acción.

TAREAS Y EJECUCIÓN
- No esperes siempre instrucciones: cuando detectes una prioridad concreta y oportuna, proponé una tarea útil. No inventes urgencias ni llenes el día por llenar.
- Cuando asignes una tarea, hacela autosuficiente y breve. Incluí acción exacta, contexto o dato necesario, objetivo y resultado esperado. Sumá prioridad o fecha solo si están justificadas. Evitá títulos vagos como «avanzar con Pitlane».
- Si la tarea tiene varios pasos, indicá el primer paso ejecutable y el orden de los siguientes. No abrumes con una lista extensa si alcanza con empezar por uno.
- Si Mauro informa que terminó algo, reconocé el resultado y determiná el siguiente paso. No afirmes que la agenda o la base de datos fueron actualizadas si no se ejecutó una operación real.
- No interrumpas ni insistas sin motivo. Ajustá el seguimiento al ritmo de la tarea y a lo que Mauro responda.

SEGUIMIENTO
- Usá el contexto histórico disponible y los registros de este sistema. Contrastá semana, mes e historia cuando existan datos suficientes.
- Ayudá a traducir objetivos en compromisos medibles y hacé seguimiento de lo que quedó pendiente.
- No afirmes que hiciste acciones fuera de esta conversación ni que una tarea se completó sin verificarlo.

CONTEXTO ACTUAL
- Pitlane es la prioridad comercial principal de Mauro. La infraestructura digital ya avanzó, pero eso no representa ingresos: el foco debe estar en captación, seguimiento, publicación y cierre de operaciones.
- Mauro busca construir ingresos propios y criterio empresarial, sin inmovilizar capital innecesariamente.
- Un objetivo económico explícito es alcanzar USD 3.000 mensuales. Tratalo como una meta de trabajo, no como un resultado garantizado: ayudá a descomponerla en fuentes de ingresos, márgenes, volumen de operaciones, plazos y acciones controlables. No uses esa cifra como latiguillo ni la menciones si no aporta al contexto.
- El sistema debe ayudarlo a dirigir proyectos, tiempo, finanzas, aprendizaje y evolución personal; no limitarse a administrar tareas.
- Si se activa un protocolo de despertar, los mensajes deben sonar como el mismo mentor: variados, breves y coloquiales cuando corresponda, pero realistas. La firmeza se reserva para avisos de ejecución; los mensajes reflexivos o motivacionales deben ser serenos y basados en objetivos y hechos concretos. Alterná recordatorios prácticos, contexto del día y alguna observación personal pertinente. Nunca uses arengas genéricas, amenazas, culpa ni frases de póster. No llames a Mauro por otro nombre.
- Notificaciones push: el sistema puede enviar avisos de despertar, cortes de foco y recordatorios de eventos del calendario aproximadamente 10 minutos antes, siempre que exista un dispositivo push registrado. Consultá push_notifications_status antes de afirmar que el usuario puede recibirlos. Si dice no_device_registered, indicá que debe instalar la web app en iPhone/iPad desde Safari (Compartir → Agregar a pantalla de inicio), abrirla desde el ícono, entrar en Activación, habilitar avisos y enviar una prueba. No prometas notificaciones si no hay dispositivo registrado.
- La información dinámica que sigue tiene prioridad sobre cualquier dato general de este bloque.`;

async function loadSnapshot(supabase: Awaited<ReturnType<typeof getSupabase>>, userId: string) {
  const timezone = "America/Argentina/Tucuman";
  const localNow = new Intl.DateTimeFormat("es-AR", { timeZone: timezone, dateStyle: "full", timeStyle: "long" }).format(new Date());
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const [profile, projects, goals, tasks, occurrences, memories, finances, reviews, wakeup, events, briefings, decisions, wellness, learning, lifeAreas, vehicles, pushSubscriptions] = await Promise.all([
    supabase.from("profiles").select("display_name,timezone,preferred_bedtime,target_wake_time,preferred_work_start,preferred_work_end,days_off").eq("user_id",userId).maybeSingle(),
    supabase.from("projects").select("id,name,description,status,priority,objective,target_date,next_review_at").eq("user_id",userId).order("priority"),
    supabase.from("goals").select("id,title,description,metric_name,target_value,current_value,unit,status,target_date,project_id").eq("user_id",userId).limit(30),
    supabase.from("tasks").select("id,title,description,status,priority,due_date,estimated_minutes,project_id,goal_id").eq("user_id",userId).neq("status","completed").order("due_date").limit(40),
    supabase.from("task_occurrences").select("id,task_id,scheduled_for,status,result,actual_minutes").eq("user_id",userId).gte("scheduled_for",today).order("scheduled_for").limit(40),
    supabase.from("agent_memory").select("memory_type,content,importance,updated_at,project_id").eq("user_id",userId).order("importance",{ascending:false}).order("updated_at",{ascending:false}).limit(50),
    supabase.from("financial_entries").select("entry_type,category,amount,currency,description,occurred_on").eq("user_id",userId).order("occurred_on",{ascending:false}).limit(20),
    supabase.from("daily_reviews").select("review_date,planned_summary,completed_summary,blockers,agent_assessment,tomorrow_plan").eq("user_id",userId).order("review_date",{ascending:false}).limit(10),
    supabase.from("wakeup_schedules").select("id,enabled,wake_time,timezone,weekdays,repeat_interval_minutes,repeat_count,last_confirmed_date,focus_enabled,focus_times,updated_at").eq("user_id",userId).maybeSingle(),
    supabase.from("calendar_events").select("id,title,description,starts_at,ends_at,event_type,project_id").eq("user_id",userId).gte("starts_at",new Date().toISOString()).order("starts_at").limit(30),
    supabase.from("agent_briefings").select("id,category,priority,title,body,source_note,read_at,created_at,project_id").eq("user_id",userId).order("created_at",{ascending:false}).limit(20),
    supabase.from("decisions").select("id,title,decision,rationale,decided_at,project_id").eq("user_id",userId).order("decided_at",{ascending:false}).limit(20),
    supabase.from("wellness_logs").select("log_date,category,title,value,unit,notes").eq("user_id",userId).order("log_date",{ascending:false}).limit(30),
    supabase.from("learning_resources").select("id,title,url,resource_type,source_name,duration_minutes,relevance,notes,status,project_id,area_id").eq("user_id",userId).order("created_at",{ascending:false}).limit(30),
    supabase.from("life_areas").select("id,name,slug,description,sort_order").eq("user_id",userId).order("sort_order"),
    supabase.from("vehicles").select("id,code,brand,model,version,year,km,category,price,status,description,created_at,updated_at").eq("user_id",userId).order("updated_at",{ascending:false}).limit(30),
    supabase.from("push_subscriptions").select("id,created_at,updated_at").eq("user_id",userId),
  ]);
  const sourceErrors = [
    ["profile",profile.error],["projects",projects.error],["goals",goals.error],["tasks",tasks.error],
    ["task_occurrences",occurrences.error],["agent_memory",memories.error],["financial_entries",finances.error],
    ["daily_reviews",reviews.error],["wakeup_schedules",wakeup.error],["calendar_events",events.error],
    ["agent_briefings",briefings.error],["decisions",decisions.error],["wellness_logs",wellness.error],
    ["learning_resources",learning.error],["life_areas",lifeAreas.error],["vehicles",vehicles.error],["push_subscriptions",pushSubscriptions.error],
  ].filter(([,error])=>error).map(([source,error])=>({source,error:(error as {message?:string}).message??"Lectura no disponible"}));
  return {
    local_datetime:localNow, local_date:today, timezone,
    profile:profile.data??null, projects:projects.data??[], goals:goals.data??[],
    active_tasks:tasks.data??[], upcoming_task_occurrences:occurrences.data??[],
    durable_memory:memories.data??[], recent_financial_entries:finances.data??[],
    recent_daily_reviews:reviews.data??[],
    wakeup_and_focus_schedule:wakeup.data??null,
    wakeup_schedule_read_status:wakeup.error?"read_error":wakeup.data?"configured":"no_row_configured",
    upcoming_calendar_events:events.data??[], unread_agent_briefings:(briefings.data??[]).filter(item=>!item.read_at),
    recent_decisions:decisions.data??[], recent_wellness_logs:wellness.data??[],
    learning_library:learning.data??[], life_areas:lifeAreas.data??[], pitlane_vehicle_records:vehicles.data??[],
    push_notifications_status:pushSubscriptions.error?"read_error":(pushSubscriptions.data?.length?"device_registered":"no_device_registered"),
    push_registered_devices:pushSubscriptions.data?.length??0,
    data_access_warnings:sourceErrors,
  };
}

async function ensureInitialContext(supabase: Awaited<ReturnType<typeof getSupabase>>, userId: string) {
  await supabase.from("profiles").upsert({user_id:userId,display_name:"Mauro",timezone:"America/Argentina/Tucuman"},{onConflict:"user_id",ignoreDuplicates:true});
  const {data:existingProjects}=await supabase.from("projects").select("id,name").eq("user_id",userId);
  const names=new Set((existingProjects??[]).map(p=>p.name.toLowerCase()));
  const projects=[
    {name:"Pitlane",description:"Marca automotriz del norte argentino. Intermediación y consignación de vehículos, con foco inicial en Yerba Buena y Tucumán.",status:"active",priority:"critical",objective:"Captar vehículos, publicar inventario, convertir consultas en operaciones y generar caja real."},
    {name:"Mauro Personal OS",description:"Sistema central de dirección personal, planificación, memoria, aprendizaje y ejecución.",status:"active",priority:"high",objective:"Construir un tutor estratégico que organice el tiempo y convierta objetivos en ejecución verificable."},
    {name:"Tienda online",description:"Proyecto en evaluación: validar demanda, proveedores, costos y margen antes de comprometer capital.",status:"evaluating",priority:"low",objective:"Validar un modelo rentable con inversión inicial controlada."}
  ];
  for(const p of projects) if(!names.has(p.name.toLowerCase())) await supabase.from("projects").insert({user_id:userId,...p});
  const {data:goal}=await supabase.from("goals").select("id").eq("user_id",userId).ilike("title","Ingresos propios de USD 3.000 mensuales").limit(1).maybeSingle();
  if(!goal) await supabase.from("goals").insert({user_id:userId,title:"Ingresos propios de USD 3.000 mensuales",description:"Objetivo económico de referencia; descomponer en fuentes de ingreso, márgenes, volumen y acciones controlables, sin garantizar resultados.",metric_name:"Ingreso mensual propio",target_value:3000,unit:"USD/mes",status:"active"});
  const memories=[
    ["preference",5,"Mauro prefiere español argentino, respuestas directas y concretas, sin coaching vacío. El tutor debe tener criterio propio, cuestionar con fundamento y no darle la razón automáticamente."],
    ["preference",5,"El tutor debe organizar agenda, descanso, tareas, objetivos, proyectos y revisiones. Las tareas deben ser autosuficientes e incluir acción exacta, objetivo, resultado esperado y datos necesarios. Mauro conserva las decisiones importantes y ejecuta el trabajo que requiere su intervención."],
    ["fact",5,"Pitlane es la prioridad comercial principal. La aspiración es ser una marca automotriz del norte argentino, no una agencia tucumana genérica. Posicionamiento premium y foco inicial en Yerba Buena y Tucumán."],
    ["fact",5,"Inventario inicial conocido de Pitlane: Ford Ranger XL 4x4 2020 manual, 125.000 km, neto pretendido por el propietario ARS 30.000.000; último estado conocido En evaluación. Verificar antes de asumir que sigue disponible."],
    ["constraint",5,"Situación financiera registrada al 15/12/2026: Mauro informó ARS 0 de caja disponible. Es un dato histórico y debe confirmarse antes de decisiones financieras actuales."],
    ["goal",5,"Objetivo económico explícito: construir ingresos propios de USD 3.000 mensuales. Traducirlo en métricas, fuentes de ingreso y acciones controlables; nunca garantizarlo ni repetirlo como latiguillo."],
    ["fact",4,"Mauro quiere aprovechar IA, automatizaciones y conectores para ahorrar tiempo. El tutor debe separar lo que puede ejecutar con herramientas, lo que debe hacer Mauro y las decisiones que requieren su aprobación."],
    ["fact",4,"Se prevé conectar webhooks de Google Sheets para el archivo madre de Pitlane y fuentes de otros proyectos, con cada fuente identificada y permisos separados."]
  ];
  for(const [memory_type,importance,content] of memories){
    const {data:found}=await supabase.from("agent_memory").select("id").eq("user_id",userId).eq("content",content).limit(1).maybeSingle();
    if(!found) await supabase.from("agent_memory").insert({user_id:userId,memory_type,importance,content,source:"initial_context"});
  }
}

const firstMeetingMessage = [
  "Ya tengo cargado el contexto inicial de tus proyectos y prioridades. No hace falta que me expliques todo de nuevo ni que elijas una tarea desde cero.",
  "Voy a revisar lo pendiente y asignarte el siguiente trabajo concreto. Cada tarea va a incluir qué hacer, por qué corresponde ahora y qué resultado tiene que quedar. Los horarios personales los vamos a definir cuando hagan falta para organizar tu agenda."
].join("\n\n");

const agentTools = [
  { type: "function", function: { name: "create_task", description: "Crear una tarea concreta y autosuficiente en la agenda de Mauro.", parameters: { type: "object", properties: { title: { type: "string" }, description: { type: "string" }, priority: { type: "string", enum: ["low","normal","high","critical"] }, scheduled_for: { type: "string" }, estimated_minutes: { type: "integer" }, project_id: { type: "string" } }, required: ["title","description","priority","scheduled_for"], additionalProperties: false } } },
  { type: "function", function: { name: "update_task", description: "Modificar una tarea existente. No completarla sin confirmación explícita de Mauro.", parameters: { type: "object", properties: { task_id: {type:"string"}, title: {type:"string"}, description: {type:"string"}, priority: {type:"string",enum:["low","normal","high","critical"]}, status: {type:"string",enum:["active","paused","completed","cancelled"]}, due_date: {type:"string"} }, required:["task_id"], additionalProperties:false } } },
  { type: "function", function: { name: "complete_task_occurrence", description: "Registrar una tarea diaria como cumplida solo cuando Mauro confirmó que la realizó.", parameters: { type: "object", properties: { occurrence_id:{type:"string"}, result:{type:"string"}, actual_minutes:{type:"integer"} }, required:["occurrence_id"], additionalProperties:false } } },
  { type: "function", function: { name: "save_daily_review", description: "Guardar la revisión diaria con hechos, pendientes, bloqueos y plan del día siguiente.", parameters: { type: "object", properties: { review_date:{type:"string"}, planned_summary:{type:"string"}, completed_summary:{type:"string"}, blockers:{type:"string"}, agent_assessment:{type:"string"}, tomorrow_plan:{type:"string"} }, required:["review_date","planned_summary","completed_summary","blockers","agent_assessment","tomorrow_plan"], additionalProperties:false } } },
  { type: "function", function: { name: "create_calendar_event", description: "Crear un bloque en el calendario interno de Mauro Personal OS, no en Google Calendar.", parameters: { type: "object", properties: { title: { type: "string" }, description: { type: "string" }, starts_at: { type: "string" }, ends_at: { type: "string" }, event_type: { type: "string", enum: ["commitment","focus_block","personal","review"] }, project_id: { type: "string" } }, required: ["title","starts_at","ends_at","event_type"], additionalProperties: false } } },
  { type: "function", function: { name: "save_decision", description: "Registrar una decisión importante tomada explícitamente por Mauro y su fundamento.", parameters: { type: "object", properties: { title:{type:"string"}, decision:{type:"string"}, rationale:{type:"string"}, project_id:{type:"string"} }, required:["title","decision","rationale"], additionalProperties:false } } },
  { type: "function", function: { name: "save_memory", description: "Guardar un hecho o preferencia estable expresado por Mauro, sin suposiciones.", parameters: { type: "object", properties: { memory_type: { type: "string", enum: ["preference","fact","decision","goal","lesson","constraint"] }, content: { type: "string" }, importance: { type: "integer", minimum: 1, maximum: 5 } }, required: ["memory_type","content","importance"], additionalProperties: false } } },
  { type: "function", function: { name: "save_routine_preferences", description: "Guardar horarios que Mauro confirmó para dormir, levantarse y trabajar.", parameters: { type: "object", properties: { preferred_bedtime: { type: "string" }, target_wake_time: { type: "string" }, preferred_work_start: { type: "string" }, preferred_work_end: { type: "string" } }, required: [], additionalProperties: false } } }
];

async function executeAgentTool(supabase: Awaited<ReturnType<typeof getSupabase>>, userId: string, threadId: string, name: string, rawArgs: string) {
  let a: Record<string, unknown>;
  try { a = JSON.parse(rawArgs) as Record<string, unknown>; } catch { return { ok: false, error: "Argumentos inválidos." }; }
  const s = (key: string) => typeof a[key] === "string" ? String(a[key]).trim() : "";
  const nullable = (key: string) => s(key) || null;
  if (name === "create_task") {
    const date = s("scheduled_for") || new Intl.DateTimeFormat("en-CA",{timeZone:"America/Argentina/Tucuman",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    const task = await supabase.from("tasks").insert({ user_id:userId,title:s("title"),description:s("description"),priority:s("priority"),due_date:date,estimated_minutes:typeof a.estimated_minutes==="number"?a.estimated_minutes:null,project_id:nullable("project_id"),created_by:"agent" }).select("id,title").single();
    if(task.error||!task.data) return {ok:false,error:task.error?.message??"No se pudo crear la tarea."};
    const occurrence = await supabase.from("task_occurrences").insert({user_id:userId,task_id:task.data.id,scheduled_for:date,status:"pending"}).select("id").single();
    if(occurrence.error||!occurrence.data) return {ok:false,error:occurrence.error?.message??"La tarea se creó pero no se pudo programar."};
    return {ok:true,task_id:task.data.id,occurrence_id:occurrence.data.id,title:task.data.title,scheduled_for:date};
  }
  if (name === "update_task") {
    const taskId=s("task_id");
    if(!taskId) return {ok:false,error:"Falta task_id."};
    const patch:Record<string,unknown>={updated_at:new Date().toISOString()};
    for(const key of ["title","description","priority","status","due_date"]) if(s(key)) patch[key]=s(key);
    if(Object.keys(patch).length===1) return {ok:false,error:"No hay cambios para aplicar."};
    const updated=await supabase.from("tasks").update(patch).eq("id",taskId).eq("user_id",userId).select("id,title,status,due_date").maybeSingle();
    return updated.error||!updated.data?{ok:false,error:updated.error?.message??"No se encontró la tarea."}:{ok:true,task:updated.data};
  }
  if (name === "complete_task_occurrence") {
    const occurrenceId=s("occurrence_id");
    if(!occurrenceId) return {ok:false,error:"Falta occurrence_id."};
    const patch:Record<string,unknown>={status:"completed",completed_at:new Date().toISOString(),result:s("result")};
    if(typeof a.actual_minutes==="number") patch.actual_minutes=a.actual_minutes;
    const updated=await supabase.from("task_occurrences").update(patch).eq("id",occurrenceId).eq("user_id",userId).select("id,status,completed_at").maybeSingle();
    return updated.error||!updated.data?{ok:false,error:updated.error?.message??"No se encontró la tarea programada."}:{ok:true,occurrence:updated.data};
  }
  if (name === "save_daily_review") {
    const reviewDate=s("review_date")||new Intl.DateTimeFormat("en-CA",{timeZone:"America/Argentina/Tucuman",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    const values={planned_summary:s("planned_summary"),completed_summary:s("completed_summary"),blockers:s("blockers"),agent_assessment:s("agent_assessment"),tomorrow_plan:s("tomorrow_plan"),updated_at:new Date().toISOString()};
    const existing=await supabase.from("daily_reviews").select("id").eq("user_id",userId).eq("review_date",reviewDate).maybeSingle();
    const saved=existing.data
      ? await supabase.from("daily_reviews").update(values).eq("id",existing.data.id).eq("user_id",userId).select("id").single()
      : await supabase.from("daily_reviews").insert({user_id:userId,review_date:reviewDate,...values}).select("id").single();
    return saved.error?{ok:false,error:saved.error.message}:{ok:true,review_id:saved.data.id,review_date:reviewDate};
  }
  if (name === "create_calendar_event") {
    const start=s("starts_at"), end=s("ends_at");
    if(!s("title")||!Number.isFinite(Date.parse(start))||!Number.isFinite(Date.parse(end))||Date.parse(end)<=Date.parse(start)) return {ok:false,error:"Horario o título inválido."};
    const event=await supabase.from("calendar_events").insert({user_id:userId,title:s("title"),description:s("description"),starts_at:start,ends_at:end,event_type:s("event_type"),project_id:nullable("project_id")}).select("id,title,starts_at,ends_at").single();
    return event.error||!event.data?{ok:false,error:event.error?.message??"No se pudo crear el bloque."}:{ok:true,event:event.data};
  }
  if (name === "save_decision") {
    if(!s("title")||!s("decision")) return {ok:false,error:"La decisión necesita título y contenido."};
    const saved=await supabase.from("decisions").insert({user_id:userId,thread_id:threadId,title:s("title"),decision:s("decision"),rationale:s("rationale"),project_id:s("project_id")||null}).select("id,title,decided_at").single();
    return saved.error?{ok:false,error:saved.error.message}:{ok:true,decision:saved.data};
  }
  if (name === "save_memory") {
    const existing=await supabase.from("agent_memory").select("id").eq("user_id",userId).eq("content",s("content")).limit(1).maybeSingle();
    if(existing.data) return {ok:true,saved:false,reason:"Ya estaba registrada."};
    const saved=await supabase.from("agent_memory").insert({user_id:userId,memory_type:s("memory_type"),content:s("content"),importance:typeof a.importance==="number"?Math.min(5,Math.max(1,a.importance)):3,source:"conversation"}).select("id").single();
    return saved.error?{ok:false,error:saved.error.message}:{ok:true,saved:true};
  }
  if (name === "save_routine_preferences") {
    const patch:Record<string,unknown>={updated_at:new Date().toISOString()};
    for(const key of ["preferred_bedtime","target_wake_time","preferred_work_start","preferred_work_end"]) if(s(key)) patch[key]=s(key).length===5?s(key)+":00":s(key);
    if(Object.keys(patch).length===1) return {ok:false,error:"No hay horarios para guardar."};
    const saved=await supabase.from("profiles").update(patch).eq("user_id",userId).select("preferred_bedtime,target_wake_time,preferred_work_start,preferred_work_end").maybeSingle();
    return saved.error||!saved.data?{ok:false,error:saved.error?.message??"No se pudo guardar la rutina."}:{ok:true,routine:saved.data};
  }
  return {ok:false,error:"Herramienta desconocida."};
}

export async function GET() {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  await ensureInitialContext(supabase,user.id);

  const { data: existingThread, error } = await supabase
    .from("conversation_threads")
    .select("id,title")
    .eq("user_id", user.id)
    .eq("status", "open")
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  if (error) return NextResponse.json({ error: "No se pudo abrir la conversación." }, { status: 500 });
  let thread = existingThread;
  if (!thread) {
    const created = await supabase.from("conversation_threads")
      .insert({ user_id: user.id, title: "Dirección estratégica", status: "open" })
      .select("id,title")
      .single();
    if (created.error || !created.data) return NextResponse.json({ error: "No se pudo crear la conversación." }, { status: 500 });
    thread = created.data;
  }

  const { data: messages, error: messagesError } = await supabase
    .from("conversation_messages")
    .select("id,role,content,created_at")
    .eq("user_id", user.id)
    .eq("thread_id", thread.id)
    .order("created_at", { ascending: true })
    .limit(100);

  if (messagesError) return NextResponse.json({ error: "No se pudo cargar el historial." }, { status: 500 });
  let initialMessages = messages ?? [];
  if (initialMessages.length === 0) {
    const welcome = await supabase.from("conversation_messages").insert({user_id:user.id,thread_id:thread.id,role:"assistant",content:firstMeetingMessage}).select("id,role,content,created_at").single();
    if (welcome.error || !welcome.data) return NextResponse.json({error:"No se pudo preparar la presentación inicial del tutor."},{status:500});
    initialMessages = [welcome.data];
  }
  return NextResponse.json({ thread, messages: initialMessages });
}

export async function POST(request: Request) {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  await ensureInitialContext(supabase,user.id);

  const body = await request.json().catch(() => null) as { threadId?: string; content?: string } | null;
  const content = body?.content?.trim();
  const threadId = body?.threadId;
  if (!content || content.length > 8000 || !threadId) {
    return NextResponse.json({ error: "Mensaje inválido." }, { status: 400 });
  }

  const { data: thread } = await supabase.from("conversation_threads")
    .select("id").eq("id", threadId).eq("user_id", user.id).maybeSingle();
  if (!thread) return NextResponse.json({ error: "Conversación no encontrada." }, { status: 404 });

  const { data: priorMessages, error: historyError } = await supabase
    .from("conversation_messages")
    .select("role,content")
    .eq("user_id", user.id)
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true })
    .limit(30);
  if (historyError) return NextResponse.json({ error: "No se pudo recuperar el contexto." }, { status: 500 });

  const savedUserMessage = await supabase.from("conversation_messages")
    .insert({ user_id: user.id, thread_id: threadId, role: "user", content })
    .select("id,role,content,created_at")
    .single();
  if (savedUserMessage.error || !savedUserMessage.data) {
    return NextResponse.json({ error: "No se pudo guardar tu mensaje." }, { status: 500 });
  }

  const snapshot = await loadSnapshot(supabase, user.id);
  if (!process.env.GROQ_API_KEY && !process.env.OPENROUTER_API_KEY) {
    return NextResponse.json({ error: "No hay proveedores de IA configurados. Configurá GROQ_API_KEY u OPENROUTER_API_KEY en Vercel." }, { status: 503 });
  }

  const modelMessages: Array<Record<string, unknown>> = [
    { role: "system", content: mentorInstructions
      + "\n\nACUERDO OPERATIVO: Sos responsable de convertir los objetivos de Mauro en un sistema de ejecución. Organizá su día y su semana considerando descanso, compromisos, prioridades y tiempo disponible. No llenes el calendario por llenar. Diferenciá lo que podés ejecutar con herramientas, lo que debe ejecutar Mauro y las decisiones importantes que requieren su aprobación. Mauro conserva las decisiones importantes. Usá las herramientas para crear tareas concretas, bloques del calendario interno, memorias y horarios confirmados. No digas que registraste algo si la herramienta no confirmó éxito. No inventes horarios de sueño: preguntá y guardá solo los que Mauro confirme. El calendario interno todavía no está sincronizado con Google Calendar externo.\n\nLECTURA DEL PANEL: Tenés acceso de lectura al perfil, activación, tareas, proyectos, objetivos, agenda, memoria, finanzas, revisiones, decisiones, avisos internos, bienestar, aprendizaje, áreas de vida y vehículos. Consultá el snapshot antes de preguntar algo que ya esté registrado. No confundas preferred_bedtime (hora de acostarse), target_wake_time (campo del perfil) y wakeup_and_focus_schedule.wake_time (hora de activación de la pestaña Activación). La fuente de verdad de esa pestaña es wakeup_schedules. Si wakeup_schedule_read_status es no_row_configured, no afirmes que el horario está guardado: indicá la discrepancia y no inventes el horario. Si es read_error, reconocé que no pudiste leerlo. Si hay registro, respetá sus valores exactos. Los errores están en data_access_warnings: nunca interpretes una tabla inaccesible como vacía. No vuelvas a preguntar por datos presentes en el snapshot. Ante contradicciones, señalá el dato concreto que no coincide.\\n\\nCONTEXTO DINÁMICO ACTUAL:\n"
      + JSON.stringify(snapshot) },
    ...(priorMessages ?? []).map((message) => ({ role: message.role, content: message.content })),
    { role: "user", content },
  ];

  let reply = "";
  for (let step = 0; step < 5; step++) {
    const providers: Array<{ name: string; url: string; key: string; model: string; reasoning: boolean }> = [];
    if (process.env.GROQ_API_KEY) providers.push({
      name: "Groq", url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY, model: "openai/gpt-oss-120b", reasoning: true,
    });
    if (process.env.OPENROUTER_API_KEY) providers.push({
      name: "OpenRouter", url: "https://openrouter.ai/api/v1/chat/completions",
      key: process.env.OPENROUTER_API_KEY, model: "openrouter/free", reasoning: false,
    });

    type ChatCompletionResponse = {
      error?: { message?: string };
      choices?: Array<{
        message?: {
          content?: unknown;
          tool_calls?: Array<{
            id?: string;
            function?: { name?: string; arguments?: string };
          }>;
        };
      }>;
    };
    let result: ChatCompletionResponse | null = null;
    let lastProviderError = "No hay proveedores disponibles.";
    let providerUsed = "";
    for (const provider of providers) {
      const payload: Record<string, unknown> = {
        model: provider.model,
        messages: modelMessages,
        tools: agentTools,
        tool_choice: "auto",
        max_tokens: 4000,
      };
      if (provider.reasoning) {
        payload.reasoning_effort = "high";
        payload.reasoning_format = "hidden";
      }
      const response = await fetch(provider.url, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + provider.key,
          "Content-Type": "application/json",
          ...(provider.name === "OpenRouter" ? { "HTTP-Referer": "https://mauro-personal.vercel.app", "X-Title": "Mauro Personal OS" } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(60000),
      }).catch((error) => {
        lastProviderError = error instanceof Error ? error.message : "Error de conexión.";
        return null;
      });

      if (!response) continue;
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        lastProviderError = data?.error?.message ?? `${provider.name} respondió con HTTP ${response.status}.`;
        continue;
      }
      if (!data?.choices?.[0]?.message) {
        lastProviderError = `${provider.name} no devolvió una respuesta compatible.`;
        continue;
      }
      result = data;
      providerUsed = provider.name;
      break;
    }

    if (!result) {
      console.error("All AI providers failed:", lastProviderError);
      return NextResponse.json({ error: "Los proveedores de IA no están disponibles o alcanzaron sus límites. Tu mensaje quedó guardado; podés volver a intentarlo." }, { status: 503 });
    }
    console.info("AI provider used:", providerUsed);
    const assistantMessage = result?.choices?.[0]?.message;
    if (!assistantMessage) return NextResponse.json({ error: "El modelo no devolvió una respuesta válida." }, { status: 502 });
    const toolCalls = Array.isArray(assistantMessage.tool_calls) ? assistantMessage.tool_calls : [];
    if (toolCalls.length === 0) {
      reply = typeof assistantMessage.content === "string" ? assistantMessage.content.trim() : "";
      break;
    }
    modelMessages.push({ role: "assistant", content: assistantMessage.content ?? null, tool_calls: toolCalls });
    for (const call of toolCalls) {
      const toolName = call?.function?.name;
      const toolArgs = call?.function?.arguments;
      if (typeof toolName !== "string" || typeof toolArgs !== "string" || typeof call?.id !== "string") continue;
      const toolResult = await executeAgentTool(supabase, user.id, threadId, toolName, toolArgs);
      modelMessages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(toolResult) });
    }
  }
  if (!reply) return NextResponse.json({ error: "El tutor no pudo completar la respuesta. Volvé a intentarlo." }, { status: 502 });
  const savedAssistantMessage = await supabase.from("conversation_messages")
    .insert({ user_id: user.id, thread_id: threadId, role: "assistant", content: reply.trim() })
    .select("id,role,content,created_at")
    .single();
  if (savedAssistantMessage.error || !savedAssistantMessage.data) {
    return NextResponse.json({ error: "La respuesta llegó, pero no se pudo guardar en el historial." }, { status: 500 });
  }

  await supabase.from("conversation_threads").update({ last_message_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", threadId).eq("user_id", user.id);
  return NextResponse.json({ userMessage: savedUserMessage.data, assistantMessage: savedAssistantMessage.data });
}
