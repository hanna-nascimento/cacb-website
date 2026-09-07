-- Execute este arquivo uma vez em Supabase > SQL Editor.
-- Em Authentication > Users, crie somente a sua conta administrativa.

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 90),
  category text not null check (char_length(category) between 2 and 40),
  summary text not null check (char_length(summary) between 3 and 220),
  content text,
  link text,
  published_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users(id)
);

create index if not exists news_published_at_idx on public.news (published_at desc);

alter table public.news enable row level security;

-- Para projetos que já criaram a tabela antes deste campo existir.
alter table public.news add column if not exists content text;

create policy "Notícias são públicas para leitura"
  on public.news for select using (true);

create policy "Somente autor autenticado publica"
  on public.news for insert to authenticated
  with check (auth.uid() = created_by);

create policy "Autor edita as próprias notícias"
  on public.news for update to authenticated
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

create policy "Autor remove as próprias notícias"
  on public.news for delete to authenticated
  using (auth.uid() = created_by);
