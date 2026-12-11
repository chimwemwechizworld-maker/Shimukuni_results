-- Run once: Supabase > SQL Editor > New query > paste > Run.
-- 1) Term archive (powers "Progress"). It survives when you clear the sheets.
create table results_archive (
  class_id text, term text, student_id text, name text, gender text,
  overall numeric, passed int, status text, subjects jsonb,
  saved_at timestamptz default now(),
  primary key (class_id, term, student_id)
);
alter table results_archive enable row level security;
create policy "signed-in read"   on results_archive for select to authenticated using (true);
create policy "signed-in insert" on results_archive for insert to authenticated with check (true);
create policy "signed-in update" on results_archive for update to authenticated using (true);
-- 2) OPTIONAL staff list. Only used if you set REQUIRE_STAFF=1 in Netlify.
create table staff (email text primary key, full_name text, active boolean default true);
alter table staff enable row level security;
create policy "read own row" on staff for select to authenticated using (lower(email) = lower(auth.jwt() ->> 'email'));
