-- Which certifications each learner passed or chose to skip.
create table public.certifications (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item text not null check (length(item) <= 50),
  status text not null default '' check (status in ('', 'passed', 'skipped')),
  changed_at jsonb not null default '{}',
  primary key (user_id, item)
);

create trigger keep_newest before update on public.certifications for each row execute function public.keep_newest();
alter table public.certifications enable row level security;
revoke all on public.certifications from anon;
grant select, insert, update, delete on public.certifications to authenticated;
create policy "own rows" on public.certifications for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
