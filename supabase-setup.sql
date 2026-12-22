create table if not exists armazem_state (
  id text primary key,
  suppliers jsonb,
  orders jsonb not null default '{}'::jsonb,
  deliveries jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into armazem_state (id, suppliers, orders, deliveries)
values ('default', null, '{}'::jsonb, '{}'::jsonb)
on conflict (id) do nothing;
