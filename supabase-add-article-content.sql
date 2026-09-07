-- Execute somente esta migração no SQL Editor para adicionar matérias completas.
alter table public.news add column if not exists content text;
