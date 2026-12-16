-- Personal OS schema. All records are scoped to the authenticated owner.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  timezone text not null default 'America/Argentina/Tucuman',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.life_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, slug)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  area_id uuid references public.life_areas(id) on delete set null,
  name text not null,
  description text not null default '',
  status text not null default 'active' check (status in ('active','paused','completed','cancelled','evaluating')),
  priority text not null default 'normal' check (priority in ('low','normal','high','critical')),
  objective text not null default '',
  target_date date,
  next_review_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  description text not null default '',
  metric_name text,
  target_value numeric,
  current_value numeric,
  unit text,
  status text not null default 'active' check (status in ('active','paused','completed','abandoned')),
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  area_id uuid references public.life_areas(id) on delete set null,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  description text not null default '',
  priority text not null default 'normal' check (priority in ('low','normal','high','critical')),
  status text not null default 'active' check (status in ('active','paused','completed','cancelled')),
  is_recurring boolean not null default false,
  recurrence_rule text,
  estimated_minutes int check (estimated_minutes is null or estimated_minutes > 0),
  due_date date,
  created_by text not null default 'user' check (created_by in ('user','agent','system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_occurrences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  scheduled_for date not null,
  status text not null default 'pending' check (status in ('pending','in_progress','completed','deferred','blocked','cancelled')),
  started_at timestamptz,
  completed_at timestamptz,
  result text not null default '',
  actual_minutes int check (actual_minutes is null or actual_minutes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(task_id, scheduled_for)
);

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  event_type text not null default 'commitment' check (event_type in ('commitment','focus_block','personal','review')),
  created_at timestamptz not null default now()
);

create table if not exists public.daily_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  review_date date not null,
  planned_summary text not null default '',
  completed_summary text not null default '',
  blockers text not null default '',
  agent_assessment text not null default '',
  tomorrow_plan text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, review_date)
);

create table if not exists public.conversation_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  summary text not null default '',
  status text not null default 'open' check (status in ('open','archived')),
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.decisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  thread_id uuid references public.conversation_threads(id) on delete set null,
  title text not null,
  decision text not null,
  rationale text not null default '',
  decided_at timestamptz not null default now()
);

create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  url text,
  resource_type text not null default 'article' check (resource_type in ('article','video','book','course','paper','podcast','other')),
  source_name text,
  duration_minutes int,
  relevance text not null default '',
  notes text not null default '',
  status text not null default 'saved' check (status in ('suggested','saved','in_progress','completed','dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.financial_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  entry_type text not null check (entry_type in ('income','expense','investment','transfer')),
  category text not null default 'general',
  amount numeric(16,2) not null check (amount >= 0),
  currency text not null default 'ARS',
  description text not null default '',
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.wellness_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  category text not null check (category in ('training','sleep','habit','recovery','other')),
  title text not null,
  value numeric,
  unit text,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.agent_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  area_id uuid references public.life_areas(id) on delete cascade,
  memory_type text not null check (memory_type in ('preference','fact','decision','goal','lesson','constraint')),
  content text not null,
  importance int not null default 3 check (importance between 1 and 5),
  source text not null default 'conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_status_idx on public.projects(user_id, status);
create index if not exists tasks_user_status_idx on public.tasks(user_id, status);
create index if not exists task_occurrences_user_date_idx on public.task_occurrences(user_id, scheduled_for, status);
create index if not exists calendar_events_user_start_idx on public.calendar_events(user_id, starts_at);
create index if not exists financial_entries_user_date_idx on public.financial_entries(user_id, occurred_on desc);
create index if not exists conversations_user_last_message_idx on public.conversation_threads(user_id, last_message_at desc);
create index if not exists agent_memory_user_importance_idx on public.agent_memory(user_id, importance desc);

alter table public.profiles enable row level security;
alter table public.life_areas enable row level security;
alter table public.projects enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.task_occurrences enable row level security;
alter table public.calendar_events enable row level security;
alter table public.daily_reviews enable row level security;
alter table public.conversation_threads enable row level security;
alter table public.decisions enable row level security;
alter table public.learning_resources enable row level security;
alter table public.financial_entries enable row level security;
alter table public.wellness_logs enable row level security;
alter table public.agent_memory enable row level security;

create policy "owner manages profile" on public.profiles for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages life areas" on public.life_areas for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages projects" on public.projects for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages goals" on public.goals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages tasks" on public.tasks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages task occurrences" on public.task_occurrences for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages calendar events" on public.calendar_events for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages daily reviews" on public.daily_reviews for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages conversations" on public.conversation_threads for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages decisions" on public.decisions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages learning resources" on public.learning_resources for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages financial entries" on public.financial_entries for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages wellness logs" on public.wellness_logs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "owner manages agent memory" on public.agent_memory for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.profiles, public.life_areas, public.projects, public.goals, public.tasks, public.task_occurrences, public.calendar_events, public.daily_reviews, public.conversation_threads, public.decisions, public.learning_resources, public.financial_entries, public.wellness_logs, public.agent_memory to authenticated;
