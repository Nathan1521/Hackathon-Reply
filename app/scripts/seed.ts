// Remplit Supabase avec le cours de démo. Lancer : node --env-file=.env.local scripts/seed.ts
import { createClient } from "@supabase/supabase-js";
import { generateDemoData, DEMO_COURSE_ID, DEMO_SLUG, DEMO_PATCH } from "../src/lib/seed-data.ts";
import { buildSkill, defaultAnswers } from "../src/lib/skill.ts";
import { DEMO_NOTIONS, DEMO_TRAPS, DEMO_MANDATORY_STEPS } from "../src/lib/course-content.ts";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

async function must<T>(p: PromiseLike<{ error: unknown; data: T }>, label: string) {
  const { error, data } = await p;
  if (error) {
    console.error(label, error);
    process.exit(1);
  }
  return data;
}

const answers = defaultAnswers(DEMO_NOTIONS, DEMO_TRAPS, DEMO_MANDATORY_STEPS);
answers.files = [
  { name: "Cours_Algo_L2_chap1-5.pdf", kind: "cours", size: 2400000 },
  { name: "TD1_complexite.pdf", kind: "td", size: 180000 },
  { name: "TD3_gloutons.pdf", kind: "td", size: 210000 },
  { name: "TD4_prog_dynamique.pdf", kind: "td", size: 230000 },
  { name: "Corriges_TD1-TD5.pdf", kind: "corrige", size: 900000 },
  { name: "Partiel_2025.pdf", kind: "annale", size: 320000 },
];

await must(sb.from("courses").delete().eq("id", DEMO_COURSE_ID), "delete");
await must(
  sb.from("courses").insert({
    id: DEMO_COURSE_ID,
    slug: DEMO_SLUG,
    name: answers.courseName,
    level: answers.level,
    institution: answers.institution,
    teacher_name: answers.teacherName,
    exam_date: new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10),
    settings: answers,
  }),
  "course"
);
await must(
  sb.from("tutor_versions").insert({ course_id: DEMO_COURSE_ID, version: 1, system_prompt: buildSkill(answers).prompt, changelog: "Création du skill" }),
  "version"
);
await must(
  sb.from("materials").insert(answers.files.map((f) => ({ course_id: DEMO_COURSE_ID, kind: f.kind, filename: f.name }))),
  "materials"
);

const { sessions, cards, messages } = generateDemoData();
await must(sb.from("sessions").insert(sessions), "sessions");
await must(sb.from("difficulty_cards").insert(cards), "cards");
await must(sb.from("messages").insert(messages), "messages");
await must(sb.from("patches").insert({ course_id: DEMO_COURSE_ID, from_version: 1, ...DEMO_PATCH }), "patch");

console.log(`OK : ${sessions.length} séances, ${cards.length} fiches, ${messages.length} messages`);
