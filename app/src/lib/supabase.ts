import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export type Course = {
  id: string;
  slug: string;
  name: string;
  level: string | null;
  institution: string | null;
  teacher_name: string | null;
  exam_date: string | null;
  settings: Record<string, unknown> | null;
  created_at: string;
};

export type Session = {
  id: string;
  course_id: string;
  tutor_version: number;
  student_pseudo: string;
  exercise_ref: string | null;
  source: "reel" | "simulation" | "demo_live" | "claude";
  shared_with_teacher: boolean;
  resolution: string | null;
  hints_used: number;
  started_at: string;
  ended_at: string | null;
};

export type DifficultyCard = {
  id: string;
  session_id: string;
  course_id: string;
  notion: string;
  exercise_ref: string | null;
  type: string;
  description: string | null;
  excerpt: string[] | null;
  resolution: string | null;
  hints_used: number;
  created_at: string;
};

export type Patch = {
  id: string;
  course_id: string;
  from_version: number | null;
  to_version: number | null;
  notion: string | null;
  section: string | null;
  before_text: string | null;
  after_text: string | null;
  rationale: string | null;
  status: "propose" | "accepte" | "refuse";
  created_at: string;
};

export type TutorVersion = { id: string; course_id: string; version: number; system_prompt: string; changelog: string | null; created_at: string };
export type Message = { id: number; session_id: string; role: "student" | "tutor"; content: string; created_at: string };
