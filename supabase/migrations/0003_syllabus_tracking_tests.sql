create table chapters (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  book text not null,
  number int not null,
  name text not null,
  term int,
  recite_list text,
  memory_trick text,      -- study aids, editable by faculty; not classical text
  real_example text,
  unique (book, number)
);
alter table shlokas
  add column chapter_id uuid references chapters on delete set null,
  add column verse_no int,
  add column imported boolean not null default false,
  add column memory_trick text,
  add column real_example text;
create index on shlokas (chapter_id, verse_no);
drop policy shlokas_visible on shlokas;
create policy shlokas_visible on shlokas for select to authenticated
  using (status = 'published' or (is_sample and status <> 'draft'));

-- Every question a student answered.
create table answer_log (
  id bigint generated always as identity primary key,
  student_id uuid not null references profiles on delete cascade,
  item_id uuid,
  exercise text not null,
  prompt text not null,
  response text not null,
  correct_answer text not null,
  score int not null,
  created_at timestamptz not null default now()
);
create index on answer_log (student_id, created_at);

-- Time with the app open and being used, per day (IST).
create table study_days (
  student_id uuid not null references profiles on delete cascade,
  day date not null,
  seconds int not null default 0,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (student_id, day)
);
create function study_ping() returns void language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if auth.uid() is null or is_faculty() then return; end if;
  insert into study_days (student_id, day) values (auth.uid(), today)
  on conflict (student_id, day) do update set
    -- Counts real elapsed time, so extra calls cannot inflate it.
    seconds = study_days.seconds + case when now() - study_days.last_seen <= interval '75 seconds'
      then round(extract(epoch from now() - study_days.last_seen))::int else 0 end,
    last_seen = now();
end $$;

create table tests (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes on delete cascade,
  title text not null check (length(title) between 3 and 120),
  instructions text,
  start_at timestamptz not null default now(),
  due_at timestamptz not null,
  duration_min int not null default 20 check (duration_min between 1 and 180),
  max_attempts int not null default 1 check (max_attempts between 1 and 10),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table test_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references tests on delete cascade,
  type text not null check (type in ('mcq','typed')),
  prompt text not null,
  options text[],
  answer text not null,
  marks int not null default 1 check (marks between 1 and 20),
  created_at timestamptz not null default now(),
  check (type = 'typed' or (cardinality(options) between 2 and 6 and answer = any(options)))
);
create table test_attempts (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references tests on delete cascade,
  student_id uuid not null references profiles on delete cascade,
  attempt_no int not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score numeric(7,2),
  total int,
  unique (test_id, student_id, attempt_no)
);

alter table chapters enable row level security;
alter table answer_log enable row level security;
alter table study_days enable row level security;
alter table tests enable row level security;
alter table test_questions enable row level security;
alter table test_attempts enable row level security;
create policy chapters_read on chapters for select to authenticated using (true);
create policy chapters_faculty on chapters for all to authenticated using (is_faculty()) with check (is_faculty());
create policy answers_read on answer_log for select to authenticated using (student_id = auth.uid() or teaches_student(student_id));
create policy study_read on study_days for select to authenticated using (student_id = auth.uid() or teaches_student(student_id));
create policy tests_read on tests for select to authenticated using (teaches_class(class_id) or (published and in_class(class_id)));
create policy tests_write on tests for all to authenticated using (teaches_class(class_id)) with check (teaches_class(class_id));
-- Students never read this table, so answers stay on the server.
create policy questions_faculty on test_questions for all to authenticated
  using (exists(select 1 from tests t where t.id = test_id and teaches_class(t.class_id)))
  with check (exists(select 1 from tests t where t.id = test_id and teaches_class(t.class_id)));
create policy test_attempts_read on test_attempts for select to authenticated
  using (student_id = auth.uid() or exists(select 1 from tests t where t.id = test_id and teaches_class(t.class_id)));
