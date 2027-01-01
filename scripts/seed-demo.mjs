// Idempotent demo seed for MEDYA: 3 batches, 3 faculty, 12 students,
// realistic progress, streaks, XP, study_days, answer_log, recitations,
// homework assignments, and published tests with questions & attempts.
// Run with: node --env-file=.env.local scripts/seed-demo.mjs

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Missing Supabase env vars. Use: node --env-file=.env.local scripts/seed-demo.mjs");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const DEMO_PASS = "MedyaDemo@2027";
const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAILS ?? "sahiliarvind1234@gmail.com").split(",")[0].trim().toLowerCase();

const FACULTY = [
  { email: "meera.joshi@medya-demo.edu", name: "Dr. Meera Joshi", dept: "Samhita Siddhanta" },
  { email: "rajesh.kulkarni@medya-demo.edu", name: "Dr. Rajesh Kulkarni", dept: "Dravyaguna Vijnana" },
  { email: "ananya.deshpande@medya-demo.edu", name: "Dr. Ananya Deshpande", dept: "Rachana Sharira" },
];

const BATCHES = [
  { name: "1st Year BAMS — Batch B1", batch: "B1 · 60 students", join_code: "BAMS26B1" },
  { name: "1st Year BAMS — Batch B2", batch: "B2 · 60 students", join_code: "BAMS26B2" },
  { name: "1st Year BAMS — Batch B3", batch: "B3 · 45 students", join_code: "BAMS26B3" },
];

const STUDENTS = [
  // Batch B1
  { email: "aarav.deshmukh@medya-demo.edu", name: "Aarav Deshmukh", batch: 0, roll: "B1-01", tier: "top" },
  { email: "priya.nair@medya-demo.edu", name: "Priya Nair", batch: 0, roll: "B1-02", tier: "top" },
  { email: "rohan.patil@medya-demo.edu", name: "Rohan Patil", batch: 0, roll: "B1-03", tier: "mid" },
  { email: "sneha.kulkarni@medya-demo.edu", name: "Sneha Kulkarni", batch: 0, roll: "B1-04", tier: "low" },
  // Batch B2
  { email: "aditya.sharma@medya-demo.edu", name: "Aditya Sharma", batch: 1, roll: "B2-01", tier: "top" },
  { email: "kavya.iyer@medya-demo.edu", name: "Kavya Iyer", batch: 1, roll: "B2-02", tier: "mid" },
  { email: "omkar.jadhav@medya-demo.edu", name: "Omkar Jadhav", batch: 1, roll: "B2-03", tier: "mid" },
  { email: "tanvi.bhat@medya-demo.edu", name: "Tanvi Bhat", batch: 1, roll: "B2-04", tier: "low" },
  // Batch B3
  { email: "vikram.rao@medya-demo.edu", name: "Vikram Rao", batch: 2, roll: "B3-01", tier: "top" },
  { email: "ishita.verma@medya-demo.edu", name: "Ishita Verma", batch: 2, roll: "B3-02", tier: "mid" },
  { email: "siddharth.more@medya-demo.edu", name: "Siddharth More", batch: 2, roll: "B3-03", tier: "low" },
  { email: "nisha.chavan@medya-demo.edu", name: "Nisha Chavan", batch: 2, roll: "B3-04", tier: "mid" },
];

const istDay = (daysAgo = 0) => {
  const d = new Date(Date.now() - daysAgo * 864e5);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
};

async function ensureUser(existingUsers, { email, name, role, dept, roll }) {
  let user = existingUsers.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!user) {
    const { data, error } = await db.auth.admin.createUser({
      email,
      password: DEMO_PASS,
      email_confirm: true,
      user_metadata: { full_name: name },
    });
    if (error) throw new Error(`Create ${email}: ${error.message}`);
    user = data.user;
    existingUsers.push(user);
  }
  const { error: pErr } = await db.from("profiles").upsert({ id: user.id, full_name: name, role });
  if (pErr) throw new Error(`Profile ${email}: ${pErr.message}`);
  if (role === "faculty") {
    await db.from("faculty_profiles").upsert({ user_id: user.id, department: dept ?? null });
    await db.from("student_profiles").delete().eq("user_id", user.id);
  } else {
    await db.from("student_profiles").upsert({
      user_id: user.id,
      daily_goal_xp: 40,
      weekly_goal_xp: 200,
      roll_number: roll ?? null,
    });
    await db.from("faculty_profiles").delete().eq("user_id", user.id);
  }
  return user.id;
}

async function main() {
  console.log("Loading existing auth users and curriculum...");
  const { data: list, error: lErr } = await db.auth.admin.listUsers({ perPage: 500 });
  if (lErr) throw lErr;
  const users = [...list.users];

  const superAdmin = users.find((u) => u.email?.toLowerCase() === SUPERADMIN_EMAIL);
  if (!superAdmin) throw new Error(`Super Admin ${SUPERADMIN_EMAIL} not found in auth.users`);

  // Fetch real curriculum items
  const [shlokasRes, herbsRes, classRes] = await Promise.all([
    db.from("shlokas").select("id, title, devanagari, chapter_id").order("created_at").limit(12),
    db.from("herb_modules").select("id, sanskrit_name, botanical_name").limit(5),
    db.from("shloka_classifications").select("id, title").limit(4),
  ]);
  const shlokas = shlokasRes.data ?? [];
  const herbs = herbsRes.data ?? [];
  const classItems = classRes.data ?? [];
  if (shlokas.length < 4) throw new Error("Expected at least 4 shlokas in DB");

  // 1. Seed 3 Faculty members
  console.log("Seeding 3 faculty members...");
  const facultyIds = [];
  for (const f of FACULTY) {
    facultyIds.push(await ensureUser(users, { ...f, role: "faculty" }));
  }

  // 2. Seed 3 Batches (owned by Super Admin so everything is visible immediately on /faculty)
  console.log("Seeding 3 batches (B1, B2, B3)...");
  const batchIds = [];
  for (const b of BATCHES) {
    const { data: existing } = await db.from("classes").select("id").eq("join_code", b.join_code).maybeSingle();
    if (existing) {
      await db.from("classes").update({ name: b.name, batch: b.batch, faculty_id: superAdmin.id }).eq("id", existing.id);
      batchIds.push(existing.id);
    } else {
      const { data: ins, error } = await db
        .from("classes")
        .insert({ faculty_id: superAdmin.id, name: b.name, batch: b.batch, join_code: b.join_code })
        .select("id")
        .single();
      if (error) throw error;
      batchIds.push(ins.id);
    }
  }

  // 3. Seed 12 Students + enroll existing student account in B1 if present
  console.log("Seeding 12 students and enrollments...");
  const seededStudents = [];
  for (const s of STUDENTS) {
    const id = await ensureUser(users, { ...s, role: "student" });
    await db.from("class_memberships").upsert({ class_id: batchIds[s.batch], student_id: id });
    seededStudents.push({ ...s, id });
  }
  const existingRealStudent = users.find((u) => u.email?.toLowerCase() === "aidsuf24015@prpotepatilengg.ac.in");
  if (existingRealStudent) {
    await db.from("class_memberships").upsert({ class_id: batchIds[0], student_id: existingRealStudent.id });
  }

  // 4. Clean previous demo logs ONLY for @medya-demo.edu students (keeps real user logs untouched)
  const demoStudentIds = seededStudents.map((s) => s.id);
  console.log("Refreshing activity logs for demo students...");
  await Promise.all([
    db.from("quiz_attempts").delete().in("student_id", demoStudentIds),
    db.from("xp_transactions").delete().in("student_id", demoStudentIds),
    db.from("study_days").delete().in("student_id", demoStudentIds),
    db.from("answer_log").delete().in("student_id", demoStudentIds),
    db.from("recitation_attempts").delete().in("student_id", demoStudentIds),
    db.from("learning_progress").delete().in("student_id", demoStudentIds),
    db.from("revision_schedules").delete().in("student_id", demoStudentIds),
    db.from("student_achievements").delete().in("student_id", demoStudentIds),
  ]);

  const exercises = ["lines", "match", "arrange", "fill", "recall"];
  const now = Date.now();

  for (let idx = 0; idx < seededStudents.length; idx++) {
    const st = seededStudents[idx];
    const isTop = st.tier === "top";
    const isMid = st.tier === "mid";
    const streakCur = isTop ? 7 + (idx % 3) : isMid ? 3 + (idx % 2) : 0;
    const streakLong = Math.max(streakCur, isTop ? 12 : isMid ? 5 : 2);
    const activeDays = isTop ? [0, 1, 2, 3, 4, 5, 6] : isMid ? [0, 1, 3, 4, 6] : [4, 6];

    await db.from("streak_records").upsert({
      student_id: st.id,
      current: streakCur,
      longest: streakLong,
      last_active: istDay(activeDays[0]),
    });

    // Study days + XP + Quiz attempts
    const quizRows = [];
    const xpRows = [];
    const studyRows = [];
    const answerRows = [];

    for (const dAgo of activeDays) {
      const secs = isTop ? 1400 + ((idx * 173) % 900) : isMid ? 700 + ((idx * 131) % 600) : 240 + ((idx * 89) % 250);
      const tsBase = now - dAgo * 864e5 - 3600e3;
      studyRows.push({
        student_id: st.id,
        day: istDay(dAgo),
        seconds: secs,
        first_seen: new Date(tsBase - secs * 1000).toISOString(),
        last_seen: new Date(tsBase).toISOString(),
      });

      const roundsToday = isTop ? 4 : isMid ? 2 : 1;
      for (let r = 0; r < roundsToday; r++) {
        const sh = shlokas[(idx + dAgo + r) % Math.min(6, shlokas.length)];
        const score = isTop ? 82 + ((idx + r * 7 + dAgo) % 19) : isMid ? 62 + ((idx + r * 9 + dAgo) % 25) : 38 + ((idx + dAgo * 5) % 28);
        const ex = exercises[(r + dAgo) % exercises.length];
        const whenIso = new Date(tsBase - r * 420e3).toISOString();
        quizRows.push({
          student_id: st.id,
          kind: "shloka",
          item_id: sh.id,
          exercise_type: ex,
          score,
          seconds: Math.round(secs / roundsToday),
          created_at: whenIso,
        });
        xpRows.push({
          student_id: st.id,
          amount: isTop ? 25 : isMid ? 18 : 10,
          reason: `Completed ${ex} on ${sh.title}`,
          created_at: whenIso,
        });
        if (dAgo === 0) {
          const line = sh.devanagari.split("\n")[0];
          const firstWord = line.split(" ")[0];
          answerRows.push({
            student_id: st.id,
            item_id: sh.id,
            exercise: ex,
            prompt: `Recall opening word of ${sh.title}`,
            response: score >= 65 ? firstWord : "अज्ञातः",
            correct_answer: firstWord,
            score: score >= 65 ? 100 : 0,
            created_at: whenIso,
          });
        }
      }
    }

    // Learning progress across first 4 shlokas + 2 herbs + 1 classification
    const progRows = [];
    const revRows = [];
    for (let sIdx = 0; sIdx < Math.min(4, shlokas.length); sIdx++) {
      const sh = shlokas[sIdx];
      const level = isTop ? 5 + ((sIdx + idx) % 3) : isMid ? 3 + ((sIdx + idx) % 3) : 1 + (sIdx % 2);
      const acc = isTop ? 84 + ((idx + sIdx * 3) % 15) : isMid ? 64 + ((idx + sIdx * 5) % 22) : 42 + ((idx + sIdx * 7) % 25);
      progRows.push({
        student_id: st.id,
        kind: "shloka",
        item_id: sh.id,
        level: Math.min(7, level),
        attempts: isTop ? 8 + sIdx : isMid ? 4 + sIdx : 2,
        errors: isTop ? (sIdx % 2) : isMid ? 2 : 3,
        accuracy: acc,
        seconds_spent: isTop ? 620 + sIdx * 110 : isMid ? 320 + sIdx * 60 : 120 + sIdx * 30,
        last_practiced_at: new Date(now - (isTop ? 1 : isMid ? 2 : 5) * 864e5).toISOString(),
        level_changed_on: istDay(1),
      });
      if (sIdx < 2 && (!isTop || sIdx === 0)) {
        revRows.push({
          student_id: st.id,
          kind: "shloka",
          item_id: sh.id,
          due_at: new Date(now - 3600e3).toISOString(),
          interval_days: isTop ? 3 : 1,
          ease: 2.3,
        });
      }
    }
    if (herbs.length) {
      for (let hIdx = 0; hIdx < Math.min(2, herbs.length); hIdx++) {
        progRows.push({
          student_id: st.id,
          kind: "herb",
          item_id: herbs[hIdx].id,
          level: isTop ? 6 : isMid ? 3 : 1,
          attempts: isTop ? 5 : isMid ? 3 : 1,
          errors: isTop ? 0 : 1,
          accuracy: isTop ? 92 : isMid ? 74 : 50,
          seconds_spent: isTop ? 300 : 140,
          last_practiced_at: new Date(now - 864e5).toISOString(),
        });
      }
    }
    if (classItems.length) {
      progRows.push({
        student_id: st.id,
        kind: "classification",
        item_id: classItems[0].id,
        level: isTop ? 5 : 2,
        attempts: isTop ? 4 : 2,
        errors: isTop ? 0 : 1,
        accuracy: isTop ? 88 : 65,
        seconds_spent: isTop ? 240 : 110,
        last_practiced_at: new Date(now - 2 * 864e5).toISOString(),
      });
    }

    // Recitation sample for active students
    const recRows = [];
    if (activeDays.includes(0)) {
      const target = shlokas[0];
      const words = target.devanagari.replaceAll(/[।॥\n]/g, " ").split(/\s+/).filter(Boolean);
      const comp = isTop ? 92 : isMid ? 71 : 48;
      recRows.push({
        student_id: st.id,
        shloka_id: target.id,
        method: "typed",
        transcript: words.slice(0, Math.max(2, Math.round((words.length * comp) / 100))).join(" "),
        completion: comp,
        result: {
          words: words.map((w, wi) => ({
            word: w,
            status: wi < Math.round((words.length * comp) / 100) ? "correct" : "missing",
          })),
        },
        created_at: new Date(now - 1800e3).toISOString(),
      });
    }

    await Promise.all([
      studyRows.length && db.from("study_days").insert(studyRows),
      quizRows.length && db.from("quiz_attempts").insert(quizRows),
      xpRows.length && db.from("xp_transactions").insert(xpRows),
      answerRows.length && db.from("answer_log").insert(answerRows),
      progRows.length && db.from("learning_progress").insert(progRows),
      revRows.length && db.from("revision_schedules").insert(revRows),
      recRows.length && db.from("recitation_attempts").insert(recRows),
    ]);

    // Badges
    if (isTop) {
      await db.from("student_achievements").insert([
        { student_id: st.id, code: "first_mastery" },
        { student_id: st.id, code: "streak_7" },
      ]);
    } else if (isMid) {
      await db.from("student_achievements").insert([{ student_id: st.id, code: "first_mastery" }]);
    }
  }

  // 5. Seed 3 Homework Assignments (1 per batch)
  console.log("Seeding 3 homework assignments...");
  const assignDefs = [
    {
      batchIdx: 0,
      title: "Week 1: Foundational Sutrasthana Shlokas",
      kind: "shloka",
      instructions: "Complete 3 good rounds per shloka and submit one recitation attempt before Friday.",
      items: shlokas.slice(0, 2).map((s) => ({ kind: "shloka", item_id: s.id })),
      dueDays: 4,
    },
    {
      batchIdx: 1,
      title: "Dravyaguna Lab: Core Herbs Identification",
      kind: "herb",
      instructions: "Practise flashcards and matching for all assigned medicinal herbs.",
      items: herbs.slice(0, 2).map((h) => ({ kind: "herb", item_id: h.id })),
      dueDays: 5,
    },
    {
      batchIdx: 2,
      title: "Sharira Revision: Asthi & Sandhi Prakara",
      kind: "classification",
      instructions: "Complete classification quizzes scoring at least 60% on each module.",
      items: classItems.slice(0, 2).map((c) => ({ kind: "classification", item_id: c.id })),
      dueDays: 6,
    },
  ];

  for (const def of assignDefs) {
    const classId = batchIds[def.batchIdx];
    const { data: existing } = await db.from("assignments").select("id").eq("class_id", classId).eq("title", def.title).maybeSingle();
    let aid = existing?.id;
    if (!aid) {
      const { data: ins, error } = await db
        .from("assignments")
        .insert({
          class_id: classId,
          kind: def.kind,
          title: def.title,
          instructions: def.instructions,
          start_at: new Date(now - 3 * 864e5).toISOString(),
          due_at: new Date(now + def.dueDays * 864e5).toISOString(),
          required_reps: 3,
          target_score: 60,
        })
        .select("id")
        .single();
      if (error) throw error;
      aid = ins.id;
    }
    if (def.items.length) {
      await db.from("assignment_items").upsert(def.items.map((i) => ({ assignment_id: aid, ...i })));
    }
    const batchMembers = seededStudents.filter((s) => s.batch === def.batchIdx);
    for (const st of batchMembers) {
      const reps = st.tier === "top" ? 6 : st.tier === "mid" ? 3 : 1;
      const progress = st.tier === "top" ? 100 : st.tier === "mid" ? 50 : 17;
      await db.from("assignment_submissions").upsert({
        assignment_id: aid,
        student_id: st.id,
        reps,
        progress,
        accuracy: st.tier === "top" ? 91 : st.tier === "mid" ? 72 : 48,
        completed_at: st.tier === "top" ? new Date(now - 3600e3).toISOString() : null,
        is_late: false,
      });
    }
  }

  // 6. Seed 2 Published Custom Tests with Questions & Student Attempts
  console.log("Seeding 2 published tests with questions and attempts...");
  const testDefs = [
    {
      batchIdx: 0,
      title: "Unit Test 1: Swasthya & Charaka Basics",
      instructions: "Attempt all questions within 15 minutes. One attempt per student.",
      duration_min: 15,
      questions: [
        {
          type: "mcq",
          prompt: "In Sushruta's definition of Swastha, which of the following must be in equilibrium (Sama)?",
          options: ["Dosha, Agni, Dhatu & Mala", "Only Vata & Pitta", "Only Mana & Indriya", "Only Rakta Dhatu"],
          answer: "Dosha, Agni, Dhatu & Mala",
          marks: 2,
        },
        {
          type: "mcq",
          prompt: "How many Asthi are counted in the classical Sushruta Samhita?",
          options: ["206", "300", "360", "210"],
          answer: "300",
          marks: 2,
        },
        {
          type: "typed",
          prompt: "Complete the final word of: प्रसन्नात्मेन्द्रियमनाः स्वस्थ ...",
          options: null,
          answer: "इत्यभिधीयते",
          marks: 2,
        },
      ],
    },
    {
      batchIdx: 1,
      title: "Dravyaguna Quick Quiz — Module 1",
      instructions: "Identify key classical properties and botanical terminology.",
      duration_min: 10,
      questions: [
        {
          type: "mcq",
          prompt: "Which term denotes the post-digestive taste/effect of a herb in Ayurveda?",
          options: ["Rasa", "Vipaka", "Virya", "Guna"],
          answer: "Vipaka",
          marks: 2,
        },
        {
          type: "mcq",
          prompt: "Which classical property refers specifically to heating or cooling potency?",
          options: ["Virya", "Karma", "Prabhava", "Rasa"],
          answer: "Virya",
          marks: 2,
        },
      ],
    },
  ];

  for (const td of testDefs) {
    const classId = batchIds[td.batchIdx];
    const { data: existing } = await db.from("tests").select("id").eq("class_id", classId).eq("title", td.title).maybeSingle();
    let tid = existing?.id;
    if (!tid) {
      const { data: ins, error } = await db
        .from("tests")
        .insert({
          class_id: classId,
          title: td.title,
          instructions: td.instructions,
          start_at: new Date(now - 2 * 864e5).toISOString(),
          due_at: new Date(now + 7 * 864e5).toISOString(),
          duration_min: td.duration_min,
          max_attempts: 2,
          published: true,
        })
        .select("id")
        .single();
      if (error) throw error;
      tid = ins.id;
    }
    const { count: qCount } = await db.from("test_questions").select("*", { count: "exact", head: true }).eq("test_id", tid);
    if (!qCount) {
      await db.from("test_questions").insert(td.questions.map((q) => ({ test_id: tid, ...q })));
    }
    const totalMarks = td.questions.reduce((s, q) => s + q.marks, 0);
    const members = seededStudents.filter((s) => s.batch === td.batchIdx);
    for (const st of members.slice(0, 3)) {
      const sc = st.tier === "top" ? totalMarks : Math.max(2, totalMarks - 2);
      await db.from("test_attempts").upsert({
        test_id: tid,
        student_id: st.id,
        attempt_no: 1,
        started_at: new Date(now - 864e5).toISOString(),
        submitted_at: new Date(now - 864e5 + 480e3).toISOString(),
        score: sc,
        total: totalMarks,
      });
    }
  }

  console.log("\n✅ DEMO SEED COMPLETE!");
  console.log(`Batches: 3 (BAMS26B1, BAMS26B2, BAMS26B3) owned by ${SUPERADMIN_EMAIL}`);
  console.log(`Faculty demo accounts: ${FACULTY.length}`);
  console.log(`Student demo accounts: ${STUDENTS.length}${existingRealStudent ? " (+ aidsuf24015@prpotepatilengg.ac.in in B1)" : ""}`);
  console.log(`Demo password for all @medya-demo.edu accounts: ${DEMO_PASS}`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
