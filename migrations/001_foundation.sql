-- Stage 1 foundation schema, ported from the JavaScript starter.
-- Additive only: later stages can extend these tables without dropping data.

create table users (
  id bigserial primary key,
  telegram_id bigint unique not null,
  name text,
  conversation_state text not null default 'idle',
  created_at timestamptz not null default now()
);

create table activities (
  id bigserial primary key,
  user_id bigint not null references users (id) on delete cascade,
  type text not null default 'other',
  description text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table skills (
  id bigserial primary key,
  user_id bigint not null references users (id) on delete cascade,
  name text not null,
  unique (user_id, name)
);

create table activity_skills (
  activity_id bigint not null references activities (id) on delete cascade,
  skill_id bigint not null references skills (id) on delete cascade,
  primary key (activity_id, skill_id)
);

create table drafts (
  id bigserial primary key,
  activity_id bigint not null references activities (id) on delete cascade,
  platform text not null,
  body text not null,
  status text not null default 'draft'
);

-- Telegram redelivers updates. The primary key makes a second insert a no-op.
create table processed_updates (
  update_id bigint primary key,
  received_at timestamptz not null default now()
);

create index activities_user_id_idx on activities (user_id);
create index drafts_activity_id_idx on drafts (activity_id);
