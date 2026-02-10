-- Schema MVP: Diagnóstico Bússola (Carta de Navegação) — NORTE (Direção)
-- Execute no SQL Editor do Supabase.

create extension if not exists pgcrypto;

-- Diagnosis
create table if not exists public.diagnosis (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  brand_name text,
  contact_name text not null,
  mentor_name text not null,
  program_cycle text not null,
  diagnosis_type text not null default 'initial' check (diagnosis_type in ('initial', 'cycle_review')),
  diagnosis_date date not null,
  notes text,
  status text not null default 'draft' check (status in ('draft', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migração segura (caso a tabela já exista)
alter table public.diagnosis
  add column if not exists diagnosis_type text not null default 'initial'
  check (diagnosis_type in ('initial', 'cycle_review'));

-- Template (versionado)
create table if not exists public.question_template (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  method text not null,
  version text not null,
  json jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (method, version)
);

-- Answers (uma por diagnosisId + questionId)
create table if not exists public.answer (
  id uuid primary key default gen_random_uuid(),
  diagnosis_id uuid not null references public.diagnosis(id) on delete cascade,
  question_id text not null,
  value jsonb not null,
  score_computed integer,
  created_at timestamptz not null default now(),
  unique (diagnosis_id, question_id)
);

-- Snapshot (gerado ao finalizar NORTE)
create table if not exists public.score_snapshot (
  id uuid primary key default gen_random_uuid(),
  diagnosis_id uuid not null references public.diagnosis(id) on delete cascade,
  cardinal text not null default 'NORTE',
  lateral_scores jsonb not null,
  north_score integer not null,
  level text not null,
  red_flags jsonb not null,
  recommendations jsonb not null,
  generated_at timestamptz not null default now()
);

create index if not exists idx_answer_diagnosis on public.answer(diagnosis_id);
create index if not exists idx_snapshot_diagnosis on public.score_snapshot(diagnosis_id);

-- (MVP interno) Você pode manter RLS desabilitado e usar a Service Role key no backend.
-- Se você habilitar RLS futuramente, ajuste policies para leitura/escrita apenas de usuários autenticados.

