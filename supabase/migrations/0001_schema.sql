-- MEDYA schema. Run in the Supabase SQL editor or with `supabase db push`.

create type user_role as enum ('student','faculty');
create type content_status as enum ('draft','pending_verification','approved','published');
create type item_kind as enum ('shloka','herb','classification');
create type assignment_kind as enum ('shloka','herb','classification','quiz','revision','daily_mission');

-- People ---------------------------------------------------------------
create table profiles (  -- "users"
  id uuid primary key references auth.users on delete cascade,
  role user_role not null default 'student',
  full_name text not null check (length(full_name) between 1 and 80),
  created_at timestamptz not null default now()
);
create table student_profiles (
  user_id uuid primary key references profiles on delete cascade,
  daily_goal_xp int not null default 40 check (daily_goal_xp between 10 and 500),
  weekly_goal_xp int not null default 200 check (weekly_goal_xp between 50 and 3000),
  roll_number text
);
create table faculty_profiles (
  user_id uuid primary key references profiles on delete cascade,
  department text
);
create table classes (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references profiles on delete cascade,
  name text not null check (length(name) between 2 and 80),
  batch text,
  join_code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
  created_at timestamptz not null default now()
);
create table class_memberships (
  class_id uuid not null references classes on delete cascade,
  student_id uuid not null references profiles on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);
create index on class_memberships (student_id);
create index on classes (faculty_id);

-- Content --------------------------------------------------------------
create table shloka_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);
create table shlokas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  devanagari text not null,          -- one line per pada/line, newline separated
  transliteration text,
  source_id uuid references shloka_sources,
  reference text,                    -- sthana / chapter / verse
  context text,
  sandhi_vicheda text,
  translation text,
  line_translations text,            -- newline separated, parallel to devanagari
  explanation text,
  audio_url text,
  difficulty int not null default 1 check (difficulty between 1 and 3),
  status content_status not null default 'draft',
  is_sample boolean not null default false,
  verified_by uuid references profiles on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create table shloka_line_audio (
  shloka_id uuid not null references shlokas on delete cascade,
  line_no int not null,
  audio_url text not null,
  primary key (shloka_id, line_no)
);
create table shloka_word_meanings (
  id uuid primary key default gen_random_uuid(),
  shloka_id uuid not null references shlokas on delete cascade,
  position int not null,
  word text not null,
  meaning_en text not null,
  meaning_hi text,
  grammar text,
  sandhi text,
  unique (shloka_id, position)
);
create table herb_modules (  -- one herb
  id uuid primary key default gen_random_uuid(),
  sanskrit_name text not null,
  botanical_name text not null,
  common_name text,
  family text,
  identification text,
  uses text,
  notes text,
  image_url text,
  reference text,
  status content_status not null default 'draft',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create table herb_properties (
  herb_id uuid not null references herb_modules on delete cascade,
  property text not null check (property in ('rasa','guna','virya','vipaka','prabhava','karma','part used')),
  value text not null,
  primary key (herb_id, property)
);
create table shloka_classifications (  -- classification modules (Asthi, Sandhi ...)
  id uuid primary key default gen_random_uuid(),
  title text not null,
  definition text,
  total_count text,
  reference text,
  memory_aid text,
  modern_reference text,
  modern_count text,
  comparison_note text,
  status content_status not null default 'draft',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create table classification_types (
  id uuid primary key default gen_random_uuid(),
  classification_id uuid not null references shloka_classifications on delete cascade,
  position int not null,
  name text not null,
  description text not null,
  unique (classification_id, position)
);
create table exercises (  -- faculty-authored quiz sets
  id uuid primary key default gen_random_uuid(),
  kind item_kind not null,
  item_id uuid not null,
  title text not null,
  created_at timestamptz not null default now()
);
create index on exercises (kind, item_id);
create table exercise_questions (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references exercises on delete cascade,
  prompt text not null,
  options text[] not null check (cardinality(options) between 2 and 6),
  correct_index int not null check (correct_index >= 0),
  explanation text,
  check (correct_index < cardinality(options))
);

-- Assignments ----------------------------------------------------------
create table assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes on delete cascade,
  kind assignment_kind not null,
  title text not null,
  instructions text,
  start_at timestamptz not null default now(),
  due_at timestamptz not null,
  required_reps int not null default 3 check (required_reps between 1 and 200),
  target_score int check (target_score between 0 and 100),
  created_at timestamptz not null default now(),
  check (due_at > start_at)
);
create table assignment_items (
  assignment_id uuid not null references assignments on delete cascade,
  kind item_kind not null,
  item_id uuid not null,
  primary key (assignment_id, kind, item_id)
);
create table assignment_submissions (
  assignment_id uuid not null references assignments on delete cascade,
  student_id uuid not null references profiles on delete cascade,
  reps int not null default 0,
  progress int not null default 0 check (progress between 0 and 100),
  accuracy numeric(5,2),
  completed_at timestamptz,
  is_late boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (assignment_id, student_id)
);

-- Learning records (written only by the server) --------------------------
create table memorization_levels (
  level int primary key, name text not null
);
insert into memorization_levels values
 (1,'First exposure'),(2,'Recognition'),(3,'Guided practice'),(4,'Fill-in recall'),
 (5,'Independent recall'),(6,'Recitation'),(7,'Mastered'),(8,'Revision due');
create table learning_progress (
  student_id uuid not null references profiles on delete cascade,
  kind item_kind not null,
  item_id uuid not null,
  level int not null default 1 references memorization_levels,
  attempts int not null default 0,
  errors int not null default 0,
  accuracy numeric(5,2) not null default 0,
  seconds_spent int not null default 0,
  last_practiced_at timestamptz,
  level_changed_on date,
  primary key (student_id, kind, item_id)
);
create table revision_schedules (
  student_id uuid not null references profiles on delete cascade,
  kind item_kind not null,
  item_id uuid not null,
  due_at timestamptz not null,
  interval_days numeric(6,2) not null default 0,
  ease numeric(4,2) not null default 2.3,
  primary key (student_id, kind, item_id)
);
create index on revision_schedules (student_id, due_at);
create table quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles on delete cascade,
  kind item_kind not null,
  item_id uuid not null,
  exercise_type text not null,
  score int not null check (score between 0 and 100),
  seconds int not null default 0,
  created_at timestamptz not null default now()
);
create index on quiz_attempts (student_id, created_at);
create index on quiz_attempts (kind, item_id);
create table recitation_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles on delete cascade,
  shloka_id uuid not null references shlokas on delete cascade,
  method text not null check (method in ('gemini','browser','typed')),
  transcript text not null,
  completion int not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
create index on recitation_attempts (student_id, created_at);
create table xp_transactions (
  id bigint generated always as identity primary key,
  student_id uuid not null references profiles on delete cascade,
  amount int not null,
  reason text not null,
  created_at timestamptz not null default now()
);
create index on xp_transactions (student_id, created_at);
create table streak_records (
  student_id uuid primary key references profiles on delete cascade,
  current int not null default 0,
  longest int not null default 0,
  last_active date
);
create table achievement_badges (
  code text primary key, name text not null, description text not null
);
insert into achievement_badges values
 ('first_mastery','First shloka mastered','Take one shloka all the way to Mastered.'),
 ('streak_7','Seven days in a row','Practise on seven consecutive days.'),
 ('recall_10','Sanskrit recall champion','Score 90 or more on ten from-memory exercises.'),
 ('classification_expert','Classification expert','Score 80 or more on three classification modules.'),
 ('herb_master','Herb identification master','Master five herbs.'),
 ('practice_100','Hundred practice sessions','Complete 100 exercises or recitations.');
create table student_achievements (
  student_id uuid not null references profiles on delete cascade,
  code text not null references achievement_badges,
  earned_at timestamptz not null default now(),
  primary key (student_id, code)
);

-- Helper functions (security definer avoids recursive RLS) ---------------
create function is_faculty() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'faculty') $$;
create function teaches_class(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from classes where id = c and faculty_id = auth.uid()) $$;
create function in_class(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from class_memberships where class_id = c and student_id = auth.uid()) $$;
create function teaches_student(s uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from class_memberships m join classes c on c.id = m.class_id
                 where m.student_id = s and c.faculty_id = auth.uid()) $$;

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Role is never read from sign-up metadata. Faculty are promoted by the server.
  insert into profiles (id, full_name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data->>'full_name'),80),''), split_part(new.email,'@',1)));
  insert into student_profiles (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function join_class(code text) returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null or is_faculty() then raise exception 'Only students can join a class'; end if;
  select id into cid from classes where join_code = upper(trim(code));
  if cid is null then raise exception 'No class has that code'; end if;
  insert into class_memberships (class_id, student_id) values (cid, auth.uid()) on conflict do nothing;
  return cid;
end $$;

create function add_student(c uuid, student_email text) returns void language plpgsql security definer set search_path = public as $$
declare sid uuid;
begin
  if not teaches_class(c) then raise exception 'You do not manage this class'; end if;
  select p.id into sid from auth.users u join profiles p on p.id = u.id
    where lower(u.email) = lower(trim(student_email)) and p.role = 'student';
  if sid is null then raise exception 'No student account uses that email'; end if;
  insert into class_memberships (class_id, student_id) values (c, sid) on conflict do nothing;
end $$;

create function class_leaderboard(c uuid)
returns table (student_id uuid, full_name text, xp bigint) language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, coalesce(sum(x.amount),0)::bigint
  from class_memberships m
  join profiles p on p.id = m.student_id
  left join xp_transactions x on x.student_id = p.id
    and x.created_at >= date_trunc('week', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
  where m.class_id = c and (in_class(c) or teaches_class(c))
  group by p.id, p.full_name order by 3 desc, 2
$$;

-- One transaction per practice result. Only the service role may call it.
create function record_attempt(
  p_student uuid, p_kind item_kind, p_item uuid, p_type text, p_score int, p_seconds int,
  p_recitation jsonb default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  secs int := least(greatest(p_seconds,0), 900);
  rank int; lp learning_progress; rs revision_schedules; new_level int; gained int := 0; todays int; badges text[];
begin
  perform pg_advisory_xact_lock(hashtext(p_student::text));
  rank := case p_type
    when 'lines' then 1 when 'match' then 1 when 'meaning' then 1 when 'flashcard' then 1 when 'quiz' then 3
    when 'arrange' then 2 when 'reconstruct' then 3 when 'fill' then 4 when 'complete' then 4
    when 'recall' then 5 when 'recite' then 5 else 1 end;

  insert into learning_progress (student_id,kind,item_id) values (p_student,p_kind,p_item) on conflict do nothing;
  select * into lp from learning_progress where student_id=p_student and kind=p_kind and item_id=p_item;
  insert into revision_schedules (student_id,kind,item_id,due_at) values (p_student,p_kind,p_item,now()) on conflict do nothing;
  select * into rs from revision_schedules where student_id=p_student and kind=p_kind and item_id=p_item;

  -- Level moves one step at a time; an exercise can only lift you as far as its difficulty.
  new_level := lp.level;
  if p_score >= 80 then
    if lp.level <= rank then new_level := lp.level + 1;
    elsif lp.level = 6 and rank >= 5 and lp.level_changed_on < today then new_level := 7;
    end if;
  elsif p_score < 50 then new_level := greatest(1, lp.level - 1);
  end if;

  update learning_progress set
    level = new_level,
    attempts = attempts + 1,
    errors = errors + (p_score < 80)::int,
    accuracy = round((accuracy * attempts + p_score) / (attempts + 1), 2),
    seconds_spent = seconds_spent + secs,
    last_practiced_at = now(),
    level_changed_on = case when new_level <> lp.level then today else coalesce(level_changed_on, today) end
  where student_id=p_student and kind=p_kind and item_id=p_item;

  -- Spaced repetition: intervals only grow when the item was actually due.
  if p_score < 80 then
    update revision_schedules set interval_days = 0, ease = greatest(1.3, ease - 0.2), due_at = now() + interval '10 minutes'
    where student_id=p_student and kind=p_kind and item_id=p_item;
  elsif rs.due_at <= now() then
    update revision_schedules set
      interval_days = least(180, case when rs.interval_days = 0 then 1 else round(rs.interval_days * rs.ease, 2) end),
      ease = least(2.8, rs.ease + 0.05),
      due_at = now() + make_interval(secs => 86400 * least(180, case when rs.interval_days = 0 then 1 else rs.interval_days * rs.ease end))
    where student_id=p_student and kind=p_kind and item_id=p_item;
  end if;

  -- XP is capped per item and exercise per day so repeating cannot farm points.
  select count(*) into todays from quiz_attempts where student_id=p_student and item_id=p_item
    and exercise_type=p_type and (created_at at time zone 'Asia/Kolkata')::date = today;
  insert into quiz_attempts (student_id,kind,item_id,exercise_type,score,seconds)
  values (p_student,p_kind,p_item,p_type,p_score,secs);
  if todays < 5 and p_score >= 50 then
    gained := greatest(1, round(p_score / 100.0 * (4 + 2 * rank)));
    insert into xp_transactions (student_id,amount,reason) values (p_student,gained,p_type);
  end if;

  if p_recitation is not null then
    insert into recitation_attempts (student_id,shloka_id,method,transcript,completion,result)
    values (p_student,p_item,p_recitation->>'method',p_recitation->>'transcript',
            (p_recitation->>'completion')::int, p_recitation->'result');
  end if;

  insert into streak_records (student_id,current,longest,last_active) values (p_student,1,1,today)
  on conflict (student_id) do update set
    current = case when streak_records.last_active = today then streak_records.current
                   when streak_records.last_active = today - 1 then streak_records.current + 1 else 1 end,
    longest = greatest(streak_records.longest,
                   case when streak_records.last_active = today then streak_records.current
                        when streak_records.last_active = today - 1 then streak_records.current + 1 else 1 end),
    last_active = today;

  -- Assignment progress: a repetition counts when it meets the target score (default 60).
  insert into assignment_submissions (assignment_id,student_id,reps,progress,accuracy,completed_at,is_late)
  select a.id, p_student, s.reps, s.progress, s.accuracy,
         case when s.progress = 100 then now() end, s.progress = 100 and now() > a.due_at
  from assignments a
  join class_memberships m on m.class_id = a.class_id and m.student_id = p_student
  join assignment_items mine on mine.assignment_id = a.id and mine.kind = p_kind and mine.item_id = p_item
  cross join lateral (
    select sum(t.n)::int reps,
           floor(100.0 * sum(least(t.n, a.required_reps)) / (count(*) * a.required_reps))::int progress,
           round(avg(t.acc),2) accuracy
    from (
      select count(q.id) filter (where q.score >= coalesce(a.target_score,60)) n, avg(q.score) acc
      from assignment_items i
      left join quiz_attempts q on q.student_id = p_student and q.kind = i.kind and q.item_id = i.item_id
        and q.created_at >= a.start_at
      where i.assignment_id = a.id group by i.kind, i.item_id
    ) t
  ) s
  where a.start_at <= now()
  on conflict (assignment_id,student_id) do update set
    reps = excluded.reps, progress = greatest(assignment_submissions.progress, excluded.progress),
    accuracy = excluded.accuracy, updated_at = now(),
    completed_at = coalesce(assignment_submissions.completed_at, excluded.completed_at),
    is_late = case when assignment_submissions.completed_at is null then excluded.is_late else assignment_submissions.is_late end;

  with earned(code, ok) as (values
    ('first_mastery', exists(select 1 from learning_progress where student_id=p_student and kind='shloka' and level=7)),
    ('streak_7', exists(select 1 from streak_records where student_id=p_student and current>=7)),
    ('recall_10', (select count(*)>=10 from quiz_attempts where student_id=p_student and exercise_type in ('recall','recite','complete') and score>=90)),
    ('classification_expert', (select count(distinct item_id)>=3 from quiz_attempts where student_id=p_student and kind='classification' and score>=80)),
    ('herb_master', (select count(*)>=5 from learning_progress where student_id=p_student and kind='herb' and level=7)),
    ('practice_100', (select count(*)>=100 from quiz_attempts where student_id=p_student))
  ), ins as (
    insert into student_achievements (student_id,code) select p_student, code from earned where ok
    on conflict do nothing returning code
  ) select coalesce(array_agg(code),'{}') into badges from ins;

  return jsonb_build_object('xp',gained,'level',new_level,'previousLevel',lp.level,'badges',badges);
end $$;

revoke execute on function record_attempt from public, anon, authenticated;
grant execute on function record_attempt to service_role;

-- Row level security -----------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['profiles','student_profiles','faculty_profiles','classes','class_memberships',
    'shloka_sources','shlokas','shloka_line_audio','shloka_word_meanings','herb_modules','herb_properties',
    'shloka_classifications','classification_types','exercises','exercise_questions','assignments',
    'assignment_items','assignment_submissions','memorization_levels','learning_progress','revision_schedules',
    'quiz_attempts','recitation_attempts','xp_transactions','streak_records','achievement_badges','student_achievements']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;

create policy read_profiles on profiles for select to authenticated using (id = auth.uid() or teaches_student(id));
create policy own_student on student_profiles for select to authenticated using (user_id = auth.uid() or teaches_student(user_id));
create policy own_student_upd on student_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_faculty on faculty_profiles for select to authenticated using (user_id = auth.uid());

create policy classes_read on classes for select to authenticated using (faculty_id = auth.uid() or in_class(id));
create policy classes_insert on classes for insert to authenticated with check (faculty_id = auth.uid() and is_faculty());
create policy classes_change on classes for update to authenticated using (faculty_id = auth.uid()) with check (faculty_id = auth.uid());
create policy classes_delete on classes for delete to authenticated using (faculty_id = auth.uid());
create policy members_read on class_memberships for select to authenticated using (student_id = auth.uid() or teaches_class(class_id));
create policy members_delete on class_memberships for delete to authenticated using (student_id = auth.uid() or teaches_class(class_id));

create policy assignments_read on assignments for select to authenticated using (teaches_class(class_id) or in_class(class_id));
create policy assignments_write on assignments for all to authenticated using (teaches_class(class_id)) with check (teaches_class(class_id));
create policy items_read on assignment_items for select to authenticated using (exists(select 1 from assignments a where a.id = assignment_id));
create policy items_write on assignment_items for all to authenticated
  using (exists(select 1 from assignments a where a.id = assignment_id and teaches_class(a.class_id)))
  with check (exists(select 1 from assignments a where a.id = assignment_id and teaches_class(a.class_id)));
create policy subs_read on assignment_submissions for select to authenticated
  using (student_id = auth.uid() or exists(select 1 from assignments a where a.id = assignment_id and teaches_class(a.class_id)));

-- Personal records: read own, or your students'. No client writes at all.
do $$ declare t text; begin
  foreach t in array array['learning_progress','revision_schedules','quiz_attempts','recitation_attempts',
    'xp_transactions','streak_records','student_achievements']
  loop execute format('create policy %I on %I for select to authenticated using (student_id = auth.uid() or teaches_student(student_id))', t||'_read', t); end loop;
  -- Reference lists
  foreach t in array array['memorization_levels','achievement_badges','shloka_sources']
  loop execute format('create policy %I on %I for select to authenticated using (true)', t||'_read', t); end loop;
  -- Content tables edited by faculty
  foreach t in array array['shloka_sources','shlokas','shloka_line_audio','shloka_word_meanings','herb_modules',
    'herb_properties','shloka_classifications','classification_types','exercises','exercise_questions']
  loop execute format('create policy %I on %I for all to authenticated using (is_faculty()) with check (is_faculty())', t||'_faculty', t); end loop;
  -- Students see published content, plus clearly labelled samples.
  foreach t in array array['shlokas','herb_modules','shloka_classifications']
  loop execute format($p$create policy %I on %I for select to authenticated using (status = 'published' or (is_sample and status <> 'draft'))$p$, t||'_visible', t); end loop;
end $$;
-- Child rows follow their parent's visibility (the subquery is itself subject to RLS).
create policy line_audio_read on shloka_line_audio for select to authenticated using (exists(select 1 from shlokas s where s.id = shloka_id));
create policy words_read on shloka_word_meanings for select to authenticated using (exists(select 1 from shlokas s where s.id = shloka_id));
create policy herb_props_read on herb_properties for select to authenticated using (exists(select 1 from herb_modules h where h.id = herb_id));
create policy class_types_read on classification_types for select to authenticated using (exists(select 1 from shloka_classifications c where c.id = classification_id));
create policy exercises_read on exercises for select to authenticated using (
  case kind when 'shloka' then exists(select 1 from shlokas s where s.id = item_id)
            when 'herb' then exists(select 1 from herb_modules h where h.id = item_id)
            else exists(select 1 from shloka_classifications c where c.id = item_id) end);
create policy questions_read on exercise_questions for select to authenticated using (exists(select 1 from exercises e where e.id = exercise_id));
