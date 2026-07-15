create extension if not exists "pgcrypto";

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  title text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system', 'tool')),
  content text not null,
  status text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id text primary key,
  provider text not null default 'openrouter',
  model text not null default 'google/gemma-3-27b-it:free',
  api_keys jsonb not null default '{}'::jsonb,
  show_intermediate_steps boolean not null default true,
  theme text not null default 'dark',
  updated_at timestamptz not null default now()
);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.memories enable row level security;
alter table public.user_settings enable row level security;

create policy if not exists "conversations owner only" on public.conversations
  for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy if not exists "messages owner only" on public.messages
  for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy if not exists "memories owner only" on public.memories
  for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

create policy if not exists "settings owner only" on public.user_settings
  for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);

alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.memories;
