-- MathQuiz initial schema: catalog, lists, quiz sessions/attempts, stats views, RLS.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- updated_at trigger helper
-- ---------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  parent_id uuid references categories(id) on delete set null
);

alter table categories enable row level security;

create policy "categories are readable by everyone"
  on categories for select
  using (true);

-- ---------------------------------------------------------------------------
-- answer_types (lookup table, not a hardcoded enum -- new types are data rows)
-- ---------------------------------------------------------------------------
create table answer_types (
  code text primary key,
  label text not null,
  keypad_component text not null
);

alter table answer_types enable row level security;

create policy "answer_types are readable by everyone"
  on answer_types for select
  using (true);

-- ---------------------------------------------------------------------------
-- items (unified catalog + user-authored items)
-- ---------------------------------------------------------------------------
create table items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  title text not null,
  description text,
  latex_body text not null,
  answer_type text not null references answer_types(code),
  answer_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index items_category_id_idx on items(category_id);
create index items_owner_id_idx on items(owner_id);
create index items_answer_type_idx on items(answer_type);

create trigger items_set_updated_at
  before update on items
  for each row execute function set_updated_at();

alter table items enable row level security;

create policy "items are readable if global or own"
  on items for select
  using (owner_id is null or owner_id = auth.uid());

create policy "users can insert their own items"
  on items for insert
  with check (owner_id = auth.uid());

create policy "users can update their own items"
  on items for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "users can delete their own items"
  on items for delete
  using (owner_id = auth.uid());

-- ---------------------------------------------------------------------------
-- lists
-- ---------------------------------------------------------------------------
create table lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index lists_owner_id_idx on lists(owner_id);

create trigger lists_set_updated_at
  before update on lists
  for each row execute function set_updated_at();

alter table lists enable row level security;

create policy "users manage their own lists"
  on lists for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- ---------------------------------------------------------------------------
-- list_items
-- ---------------------------------------------------------------------------
create table list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references lists(id) on delete cascade,
  item_id uuid not null references items(id) on delete cascade,
  position int not null default 0,
  added_at timestamptz not null default now(),
  unique (list_id, item_id)
);

create index list_items_list_id_idx on list_items(list_id);
create index list_items_item_id_idx on list_items(item_id);

alter table list_items enable row level security;

create policy "users manage list_items through owned lists"
  on list_items for all
  using (exists (select 1 from lists where lists.id = list_items.list_id and lists.owner_id = auth.uid()))
  with check (exists (select 1 from lists where lists.id = list_items.list_id and lists.owner_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- quiz_sessions
-- ---------------------------------------------------------------------------
create table quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  list_id uuid references lists(id) on delete set null,
  mode jsonb not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index quiz_sessions_owner_started_idx on quiz_sessions(owner_id, started_at desc);

alter table quiz_sessions enable row level security;

create policy "users manage their own quiz sessions"
  on quiz_sessions for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- ---------------------------------------------------------------------------
-- quiz_session_items (the "deck as dealt" for a session)
-- ---------------------------------------------------------------------------
create table quiz_session_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references quiz_sessions(id) on delete cascade,
  item_id uuid not null references items(id) on delete restrict,
  position int not null,
  generated_params jsonb not null default '{}'::jsonb
);

create index quiz_session_items_session_id_idx on quiz_session_items(session_id);
create index quiz_session_items_item_id_idx on quiz_session_items(item_id);

alter table quiz_session_items enable row level security;

create policy "users manage session_items through owned sessions"
  on quiz_session_items for all
  using (exists (select 1 from quiz_sessions where quiz_sessions.id = quiz_session_items.session_id and quiz_sessions.owner_id = auth.uid()))
  with check (exists (select 1 from quiz_sessions where quiz_sessions.id = quiz_session_items.session_id and quiz_sessions.owner_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- quiz_attempts
-- ---------------------------------------------------------------------------
create table quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  session_item_id uuid not null unique references quiz_session_items(id) on delete cascade,
  submitted_answer jsonb not null,
  is_correct boolean not null,
  score numeric not null check (score >= 0 and score <= 1),
  time_taken_ms int,
  answered_at timestamptz not null default now()
);

create index quiz_attempts_session_item_id_idx on quiz_attempts(session_item_id);
create index quiz_attempts_answered_at_idx on quiz_attempts(answered_at);

alter table quiz_attempts enable row level security;

create policy "users manage attempts through owned sessions"
  on quiz_attempts for all
  using (exists (
    select 1 from quiz_session_items
    join quiz_sessions on quiz_sessions.id = quiz_session_items.session_id
    where quiz_session_items.id = quiz_attempts.session_item_id
      and quiz_sessions.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from quiz_session_items
    join quiz_sessions on quiz_sessions.id = quiz_session_items.session_id
    where quiz_session_items.id = quiz_attempts.session_item_id
      and quiz_sessions.owner_id = auth.uid()
  ));

-- ---------------------------------------------------------------------------
-- stats views
-- security_invoker is required: without it these views run as the view
-- owner and bypass RLS on the underlying tables, leaking all users' data.
-- ---------------------------------------------------------------------------
create view item_stats
with (security_invoker = true) as
select
  qsi.item_id,
  qs.owner_id,
  count(*) as attempts_count,
  sum((qa.is_correct)::int) as correct_count,
  avg(qa.score) as avg_score,
  avg(qa.time_taken_ms) as avg_time_taken_ms,
  max(qa.answered_at) as last_attempted_at
from quiz_attempts qa
join quiz_session_items qsi on qsi.id = qa.session_item_id
join quiz_sessions qs on qs.id = qsi.session_id
group by qsi.item_id, qs.owner_id;

create view list_stats
with (security_invoker = true) as
select
  li.list_id,
  qs.owner_id,
  count(*) as attempts_count,
  sum((qa.is_correct)::int) as correct_count,
  avg(qa.score) as avg_score,
  avg(qa.time_taken_ms) as avg_time_taken_ms,
  max(qa.answered_at) as last_attempted_at
from quiz_attempts qa
join quiz_session_items qsi on qsi.id = qa.session_item_id
join quiz_sessions qs on qs.id = qsi.session_id
join list_items li on li.item_id = qsi.item_id
group by li.list_id, qs.owner_id;
