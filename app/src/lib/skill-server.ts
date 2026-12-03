// Lecture côté serveur de ce qu'il faut pour écrire le skill d'un cours.
import { supabase } from "./supabase";
import { buildSkillFile } from "./skill-file";

export async function loadSkill(slug: string) {
  if (!supabase) return null;
  const { data: course } = await supabase.from("courses").select("id, slug, name, level, teacher_name").eq("slug", slug).maybeSingle();
  if (!course) return null;
  const [{ data: versions }, { data: patches }] = await Promise.all([
    supabase.from("tutor_versions").select("version, system_prompt").eq("course_id", course.id).order("version", { ascending: true }),
    supabase.from("patches").select("after_text, to_version").eq("course_id", course.id).eq("status", "accepte").order("to_version", { ascending: true }),
  ]);
  const base = versions?.[0]?.system_prompt ?? "";
  const version = versions?.length ? versions[versions.length - 1].version : 1;
  const rules = (patches ?? []).map((p) => p.after_text).filter(Boolean) as string[];
  return { course, version, rules, file: buildSkillFile(course, base, rules, version) };
}
