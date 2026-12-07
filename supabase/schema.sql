-- AVALON · Supabase
-- Rode no SQL Editor do projeto. Produtos e preços vivem no Sanity;
-- aqui ficam apenas dados transacionais (sacola, pedidos, rastreio, contato, leads).

-- ── Sacola anônima ───────────────────────────────────────────
-- O front gera um cart id (uuid) e sincroniza os itens (src/services/supabase.js).
create table if not exists public.carts (
  id          uuid primary key,
  items       jsonb not null default '[]'::jsonb,  -- [{ productId, color, size, quantity }]
  updated_at  timestamptz not null default now()
);

-- ── Pedidos ──────────────────────────────────────────────────
-- Criados SOMENTE pela função /api/checkout (service role). Nunca expostos ao anon.
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text not null unique,                  -- ex.: AVL-000123 (exibido ao cliente)
  cart_id           uuid references public.carts(id) on delete set null,
  customer_id       uuid references auth.users(id) on delete set null, -- null = compra como convidado
  status            text not null default 'received'
                    check (status in ('awaiting_payment','received','paid','preparing','shipped','in_transit','delivered','canceled','refunded')),
  customer_name     text not null,
  customer_email    text not null,
  customer_cpf      text not null,                         -- só dígitos
  customer_phone    text,
  shipping_address  jsonb not null,                        -- { cep, street, number, complement, district, city, state }
  shipping_method   text not null,                         -- pac | sedex
  shipping_cents    integer not null default 0,
  subtotal_cents    integer not null,
  total_cents       integer not null,
  carrier           text,
  tracking_code     text,
  payment_provider  text not null default 'infinitepay',
  payment_reference text,                                  -- id/nsu da transação na InfinitePay
  payment_url       text,                                  -- link InfinitePay ("Pagar agora" em /conta/pedidos/:id)
  created_at        timestamptz not null default now()
);

create table if not exists public.order_items (
  id           bigint generated always as identity primary key,
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   text not null,        -- _id do documento no Sanity
  product_slug text,                 -- link para a PDP na área do cliente
  product_name text not null,
  color        text,
  size         text,
  quantity     integer not null check (quantity > 0),
  unit_cents   integer not null
);

-- Linha do tempo do rastreio (/rastrear-pedido). Inserida pelo servidor/webhook.
create table if not exists public.order_events (
  id         bigint generated always as identity primary key,
  order_id   uuid not null references public.orders(id) on delete cascade,
  status     text not null,
  location   text,
  created_at timestamptz not null default now()
);

-- Consulta pública e segura de rastreio: só devolve dados se código + e-mail/CPF baterem.
-- Retorna o mesmo formato usado pelo front (src/services/orders.js).
create or replace function public.track_order(p_code text, p_contact text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'code', o.order_number,
    'status', o.status,
    'carrier', o.carrier,
    'trackingCode', o.tracking_code,
    'createdAt', o.created_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('name', i.product_name, 'color', i.color, 'size', i.size, 'quantity', i.quantity))
      from order_items i where i.order_id = o.id), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('status', e.status, 'date', e.created_at, 'location', e.location) order by e.created_at)
      from order_events e where e.order_id = o.id), '[]'::jsonb)
  )
  from orders o
  where o.order_number = upper(trim(p_code))
    and (lower(o.customer_email) = lower(trim(p_contact)) or o.customer_cpf = regexp_replace(p_contact, '\D', '', 'g'))
  limit 1;
$$;

revoke all on function public.track_order(text, text) from public;
grant execute on function public.track_order(text, text) to anon, authenticated;

-- ── Contato ──────────────────────────────────────────────────
-- Mensagens do formulário /contato (src/services/contact.js).
create table if not exists public.contact_messages (
  id           bigint generated always as identity primary key,
  name         text not null check (char_length(name) <= 120),
  email        text not null check (char_length(email) <= 200),
  subject      text not null check (subject in ('pedido','produtos','trocas','parcerias','outros')),
  order_number text check (char_length(order_number) <= 40),
  message      text not null check (char_length(message) between 10 and 5000),
  source       text,
  status       text not null default 'new' check (status in ('new','answered','archived')),
  created_at   timestamptz not null default now()
);

-- Leads (ex.: newsletter / "Conheça a cultura AVALON"), apenas com consentimento.
create table if not exists public.leads (
  id         bigint generated always as identity primary key,
  email      text not null,
  source     text,
  created_at timestamptz not null default now()
);

-- ── RLS ──────────────────────────────────────────────────────
alter table public.carts            enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.order_events     enable row level security;
alter table public.contact_messages enable row level security;
alter table public.leads            enable row level security;

-- O cliente anônimo pode gravar a própria sacola (identificada por uuid aleatório).
-- Para produção, prefira Supabase Anonymous Sign-In e políticas por auth.uid().
create policy "anon upsert carts" on public.carts for insert to anon with check (true);
create policy "anon update carts" on public.carts for update to anon using (true) with check (true);
create policy "anon insert contact" on public.contact_messages for insert to anon with check (status = 'new');
create policy "anon insert leads" on public.leads for insert to anon with check (true);
-- orders / order_items / order_events: sem políticas para anon → só a service role (servidor)
-- acessa diretamente; o público consulta apenas via track_order().

-- ════════════════════════════════════════════════════════════
-- Área do cliente (Supabase Auth) — /entrar, /conta/*
-- Front: src/services/auth.js (GoTrue REST) e src/services/account.js (PostgREST com o
-- access token do usuário → as políticas abaixo filtram por auth.uid()).
-- ════════════════════════════════════════════════════════════

-- Bancos já criados com a versão anterior deste arquivo: aplica as colunas novas.
alter table public.orders      add column if not exists customer_id uuid references auth.users(id) on delete set null;
alter table public.orders      add column if not exists payment_url text;
alter table public.order_items add column if not exists product_slug text;
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('awaiting_payment','received','paid','preparing','shipped','in_transit','delivered','canceled','refunded'));
create index if not exists orders_customer_idx on public.orders (customer_id, created_at desc);

-- Perfil 1:1 com auth.users (e-mail fica no Auth).
create table if not exists public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  name             text,
  cpf              text,              -- só dígitos
  phone            text,              -- só dígitos, com DDD
  whatsapp_opt_in  boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Cria o perfil no cadastro (nome vem de signup → data.name).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name) values (new.id, new.raw_user_meta_data ->> 'name')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  label       text not null,          -- Casa, Trabalho…
  recipient   text not null,
  cep         text not null,          -- só dígitos
  street      text not null,
  number      text not null,
  complement  text,
  district    text not null,
  city        text not null,
  state       char(2) not null,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);
-- No máximo um endereço principal por cliente.
create unique index if not exists addresses_one_default on public.addresses (user_id) where is_default;

create table if not exists public.wishlist_items (
  user_id      uuid not null references auth.users(id) on delete cascade,
  product_slug text not null,          -- slug do produto no Sanity
  created_at   timestamptz not null default now(),
  primary key (user_id, product_slug)
);

-- Trocas e devoluções (/conta/pedidos/:id). Status atualizado pela equipe (service role).
create table if not exists public.return_requests (
  id            text primary key default ('RT-' || to_char(now(), 'YYMMDD') || '-' || substr(md5(random()::text), 1, 4)),
  user_id       uuid not null references auth.users(id) on delete cascade,
  order_number  text not null references public.orders(order_number),
  type          text not null check (type in ('troca','arrependimento','defeito')),
  items         jsonb not null,        -- [{ name, color, size, desiredSize? }]
  reason        text not null,
  notes         text,
  status        text not null default 'requested'
                check (status in ('requested','approved','received','completed','rejected')),
  created_at    timestamptz not null default now()
);

alter table public.profiles        enable row level security;
alter table public.addresses       enable row level security;
alter table public.wishlist_items  enable row level security;
alter table public.return_requests enable row level security;

create policy "own profile read"   on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "own addresses" on public.addresses for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own wishlist" on public.wishlist_items for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own returns read" on public.return_requests for select to authenticated using (auth.uid() = user_id);
-- O cliente só abre solicitação "requested" e apenas para pedido próprio e entregue.
create policy "own returns insert" on public.return_requests for insert to authenticated
  with check (
    auth.uid() = user_id and status = 'requested'
    and exists (select 1 from public.orders o
                where o.order_number = return_requests.order_number
                  and o.customer_id = auth.uid() and o.status = 'delivered')
  );

-- Pedidos: o cliente logado LÊ os próprios pedidos (escrita continua só no servidor).
create policy "own orders read" on public.orders for select to authenticated using (auth.uid() = customer_id);
create policy "own order items read" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy "own order events read" on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));
