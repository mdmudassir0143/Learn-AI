-- Personal data only. Lessons live in the project's files.
-- Every table keeps changed_at: the time each field last changed on the learner's device.

create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  product text not null default '' check (length(product) <= 100),
  changed_at jsonb not null default '{}'
);

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson int not null check (lesson between 1 and 500),
  step int not null default 0 check (step between 0 and 4),
  topic int not null default 0 check (topic between 0 and 20),
  answers jsonb not null default '{}',
  tasks jsonb not null default '{}',
  code text check (length(code) <= 50000),
  code_done boolean not null default false,
  proof text not null default '' check (length(proof) <= 20000),
  explanation text not null default '' check (length(explanation) <= 20000),
  note text not null default '' check (length(note) <= 20000),
  answer_shown boolean not null default false,
  finished_at timestamptz,
  changed_at jsonb not null default '{}',
  primary key (user_id, lesson)
);

create table public.practice_answers (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  question text not null check (length(question) <= 50),
  correct boolean not null,
  answered_at timestamptz not null,
  changed_at jsonb not null default '{}',
  primary key (user_id, id)
);

create table public.week_reviews (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week int not null check (week between 1 and 100),
  answers jsonb not null default '{}',
  rating int not null default 0 check (rating between 0 and 5),
  finished_at timestamptz,
  changed_at jsonb not null default '{}',
  primary key (user_id, week)
);

create table public.project_evidence (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item text not null check (length(item) <= 50),
  done boolean not null default false,
  link text not null default '' check (length(link) <= 2000),
  changed_at jsonb not null default '{}',
  primary key (user_id, item)
);

-- An update that arrives late must not replace a newer change to the same field.
create function public.keep_newest() returns trigger language plpgsql set search_path = '' as $$
declare
  field text;
  before jsonb := to_jsonb(old);
  keep jsonb := '{}';
  times jsonb := old.changed_at;
begin
  for field in select jsonb_object_keys(new.changed_at) loop
    if coalesce(old.changed_at ->> field, '') > (new.changed_at ->> field) then
      keep := keep || jsonb_build_object(field, before -> field);
    else
      times := times || jsonb_build_object(field, new.changed_at -> field);
    end if;
  end loop;
  -- Finished stays finished.
  if before ? 'finished_at' and before ->> 'finished_at' is not null then
    keep := keep || jsonb_build_object('finished_at', before -> 'finished_at');
  end if;
  new := jsonb_populate_record(new, keep || jsonb_build_object('changed_at', times));
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'lesson_progress', 'practice_answers', 'week_reviews', 'project_evidence'] loop
    execute format('create trigger keep_newest before update on public.%I for each row execute function public.keep_newest()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
