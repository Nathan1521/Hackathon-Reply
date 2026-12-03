import { zipSync, strToU8 } from "fflate";
import { loadSkill } from "@/lib/skill-server";
import { skillName } from "@/lib/skill-file";

// GET /api/skill/<slug>       → .zip prêt à importer dans Claude (dossier + SKILL.md)
// GET /api/skill/<slug>?md=1  → SKILL.md brut
export async function GET(req: Request, ctx: RouteContext<"/api/skill/[slug]">) {
  const { slug } = await ctx.params;
  const s = await loadSkill(slug);
  if (!s) return new Response("Cours introuvable", { status: 404 });

  if (new URL(req.url).searchParams.has("md")) {
    return new Response(s.file, { headers: { "content-type": "text/markdown; charset=utf-8" } });
  }
  const dir = skillName(s.course.name);
  const zip = zipSync({ [dir]: { "SKILL.md": strToU8(s.file) } });
  return new Response(zip as unknown as BodyInit, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${dir}.zip"`,
      "cache-control": "no-store",
    },
  });
}
