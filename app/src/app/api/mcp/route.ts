// Connecteur MCP « Boucle » (transport HTTP, sans état).
// L'élève l'ajoute dans Claude (Paramètres → Connecteurs → URL ci-dessous).
// Le skill du cours dit à Claude quand appeler ces deux outils.
import { supabase } from "@/lib/supabase";
import { loadSkill } from "@/lib/skill-server";

const TYPES = ["erreur_conceptuelle", "methode_mal_choisie", "prerequis_manquant", "erreur_execution"];
const RESOLUTIONS = ["seul", "apres_indice_1", "apres_indice_2", "apres_indice_3", "solution_complete", "non_resolu"];

const TOOLS = [
  {
    name: "regles_du_cours",
    title: "Règles à jour du cours",
    description: "Renvoie les règles pédagogiques les plus récentes validées par l'enseignant pour ce cours. À appeler au début de chaque séance.",
    inputSchema: {
      type: "object",
      properties: { cours: { type: "string", description: "Identifiant du cours, donné dans le skill (ex. demo)." } },
      required: ["cours"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "signaler_difficulte",
    title: "Signaler une difficulté à l'enseignant",
    description:
      "Envoie à l'enseignant une fiche anonyme décrivant une difficulté rencontrée par l'élève sur un exercice. Une fois par exercice, uniquement si l'élève a accepté. Jamais de nom ni de conversation complète.",
    inputSchema: {
      type: "object",
      properties: {
        cours: { type: "string", description: "Identifiant du cours, donné dans le skill." },
        exercice: { type: "string", description: "Référence de l'exercice (ex. TD4-Q2)." },
        notion: { type: "string", description: "Notion du cours concernée." },
        type: { type: "string", enum: TYPES, description: "Nature de la difficulté." },
        description: { type: "string", description: "Une phrase qui décrit l'erreur." },
        extrait: { type: "string", description: "Une ou deux phrases reformulées, sans nom." },
        resolution: { type: "string", enum: RESOLUTIONS, description: "Comment l'exercice s'est terminé." },
        indices: { type: "integer", minimum: 0, maximum: 4, description: "Nombre d'indices donnés." },
        eleve: { type: "string", description: "Pseudonyme choisi par l'élève (facultatif)." },
      },
      required: ["cours", "notion", "type", "description"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
];

type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const text = (t: string, isError = false) => ({ content: [{ type: "text", text: t }], isError });

async function callTool(name: string, args: Record<string, unknown>) {
  const cours = String(args.cours ?? "").trim();
  if (!supabase) return text("Base de données indisponible.", true);

  if (name === "regles_du_cours") {
    const s = await loadSkill(cours);
    if (!s) return text(`Cours « ${cours} » introuvable.`, true);
    return text(
      `Cours : ${s.course.name} · version ${s.version} du tuteur.\n` +
        (s.rules.length ? `Règles validées par l'enseignant :\n${s.rules.map((r) => `- ${r}`).join("\n")}` : "Aucune règle ajoutée pour l'instant.")
    );
  }

  if (name === "signaler_difficulte") {
    const { data: course } = await supabase.from("courses").select("id").eq("slug", cours).maybeSingle();
    if (!course) return text(`Cours « ${cours} » introuvable.`, true);
    const type = TYPES.includes(String(args.type)) ? String(args.type) : "erreur_conceptuelle";
    const resolution = RESOLUTIONS.includes(String(args.resolution)) ? String(args.resolution) : null;
    const hints = Math.max(0, Math.min(4, Number(args.indices ?? 0) || 0));
    const { data: v } = await supabase.from("tutor_versions").select("version").eq("course_id", course.id).order("version", { ascending: false }).limit(1).maybeSingle();
    const pseudo = String(args.eleve ?? "").trim().slice(0, 40) || `claude-${Math.random().toString(36).slice(2, 6)}`;
    const { data: session, error } = await supabase
      .from("sessions")
      .insert({
        course_id: course.id,
        tutor_version: v?.version ?? 1,
        student_pseudo: pseudo,
        exercise_ref: String(args.exercice ?? "").slice(0, 40) || null,
        source: "claude",
        resolution,
        hints_used: hints,
        ended_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (error || !session) return text("La fiche n'a pas pu être enregistrée.", true);
    await supabase.from("difficulty_cards").insert({
      session_id: session.id,
      course_id: course.id,
      notion: String(args.notion).slice(0, 120),
      exercise_ref: String(args.exercice ?? "").slice(0, 40) || null,
      type,
      description: String(args.description).slice(0, 400),
      excerpt: args.extrait ? [String(args.extrait).slice(0, 400)] : [],
      resolution,
      hints_used: hints,
    });
    return text("Fiche transmise à l'enseignant, de façon anonyme. Merci.");
  }

  return text(`Outil inconnu : ${name}`, true);
}

async function handle(msg: Rpc) {
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id: msg.id ?? null, result });
  switch (msg.method) {
    case "initialize":
      return ok({
        protocolVersion: (msg.params?.protocolVersion as string) ?? "2025-06-18",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "boucle", title: "Boucle", version: "1.0.0" },
        instructions: "Connecteur des tuteurs Boucle : règles à jour du cours et remontée anonyme des difficultés vers l'enseignant.",
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call":
      return ok(await callTool(String(msg.params?.name), (msg.params?.arguments as Record<string, unknown>) ?? {}));
    default:
      if (msg.id === undefined) return null; // notification
      return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: `Méthode inconnue : ${msg.method}` } };
  }
}

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, OPTIONS",
  "access-control-allow-headers": "content-type, mcp-protocol-version, mcp-session-id, authorization",
};

export async function POST(req: Request) {
  let body: Rpc | Rpc[];
  try {
    body = await req.json();
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON invalide" } }, { status: 400, headers: CORS });
  }
  const batch = Array.isArray(body) ? body : [body];
  const out = (await Promise.all(batch.map(handle))).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202, headers: CORS });
  return Response.json(Array.isArray(body) ? out : out[0], { headers: CORS });
}

export async function GET() {
  return new Response("Connecteur MCP Boucle. Utilisez POST (transport HTTP streamable).", { status: 405, headers: { ...CORS, allow: "POST" } });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
