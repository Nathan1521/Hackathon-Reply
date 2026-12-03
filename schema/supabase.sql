-- Schéma initial (conception). Le schéma réellement déployé, avec les colonnes ajoutées
-- (slug, settings, source, resolution, to_version…), est appliqué dans le projet Supabase
-- `hackathon-reply` ; voir app/README.md et app/scripts/seed.ts.

-- Schéma de la base (Supabase / Postgres)

create table courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid not null,
  created_at timestamptz default now()
);

-- Cours, TD et corrigés. Les corrigés ne sont jamais renvoyés au client élève.
create table materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  kind text check (kind in ('cours', 'td', 'corrige', 'annale')),
  exercise_ref text,            -- ex. 'TD4-Q2'
  content text not null,
  created_at timestamptz default now()
);

-- Le skill : une ligne par version publiée.
create table tutor_versions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  version int not null,
  system_prompt text not null,
  published boolean default false,
  created_at timestamptz default now(),
  unique (course_id, version)
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  tutor_version_id uuid references tutor_versions(id),
  student_pseudo text not null, -- identifiant pseudonymisé
  exercise_ref text,
  shared_with_teacher boolean default false,
  started_at timestamptz default now(),
  ended_at timestamptz
);

create table messages (
  id bigint generated always as identity primary key,
  session_id uuid references sessions(id) on delete cascade,
  role text check (role in ('student', 'tutor')),
  content text not null,
  created_at timestamptz default now()
);

create table difficulty_cards (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  notion text not null,
  exercise_ref text,
  type text check (type in ('methode_mal_choisie', 'erreur_conceptuelle', 'prerequis_manquant', 'erreur_execution')),
  description text,
  excerpt jsonb,
  resolution text check (resolution in ('seul', 'apres_indice_1', 'apres_indice_2', 'apres_indice_3', 'solution_complete', 'non_resolu')),
  hints_used int default 0,
  created_at timestamptz default now()
);

create table patches (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  from_version_id uuid references tutor_versions(id),
  notion text,
  section text,
  before_text text,
  after_text text,
  rationale text,
  status text check (status in ('propose', 'accepte', 'refuse')) default 'propose',
  created_at timestamptz default now()
);

-- Vue pour le tableau de bord : erreurs par notion, type et version
create view dashboard_by_notion as
select s.course_id, tv.version, d.notion, d.type,
       count(*) as nb_fiches,
       count(distinct s.id) as nb_seances,
       avg(d.hints_used) as indices_moyens
from difficulty_cards d
join sessions s on s.id = d.session_id
join tutor_versions tv on tv.id = s.tutor_version_id
group by s.course_id, tv.version, d.notion, d.type;
