import Link from "next/link";
import {
  ArrowRight,
  FileUp,
  MessagesSquare,
  LayoutDashboard,
  ShieldCheck,
  Check,
  Minus,
  Lightbulb,
  GitPullRequestArrow,
  Eye,
  Wand2,
} from "lucide-react";
import SiteNav from "@/components/SiteNav";
import { ButtonLink, Card, Badge, Eyebrow, Logo } from "@/components/ui";

function HeroVisual() {
  const bars = [
    { n: "Programmation dynamique", v: 82, c: "#b4531f" },
    { n: "Algorithmes gloutons", v: 48, c: "#c08a2b" },
    { n: "Récursivité", v: 31, c: "#5b6fa8" },
    { n: "Complexité", v: 24, c: "#8a8880" },
  ];
  return (
    <div className="relative md:mb-16">
      <Card className="rise p-5 shadow-[0_30px_80px_-40px_rgba(26,26,23,0.35)]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] text-muted">Algorithmique et complexité · L2</div>
            <div className="font-serif text-lg">Cette semaine</div>
          </div>
          <Badge tone="accent">Skill v1 · 38 élèves</Badge>
        </div>
        <div className="mt-4 rounded-xl border border-warn/25 bg-warn-soft/60 p-3.5">
          <div className="text-[12px] font-medium text-warn">Point d&apos;attention</div>
          <div className="mt-0.5 text-[14px] leading-snug">
            <b>45 %</b> des séances sur <b>TD4-Q2</b> butent sur la même erreur : un choix glouton là où il faut une récurrence.
          </div>
        </div>
        <div className="mt-4 space-y-2.5">
          {bars.map((b) => (
            <div key={b.n}>
              <div className="mb-1 flex justify-between text-[12px] text-muted">
                <span>{b.n}</span>
                <span>{b.v} fiches</span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.05]">
                <div className="h-2 rounded-full" style={{ width: `${b.v}%`, background: b.c }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="rise absolute -bottom-24 -left-10 hidden w-72 p-4 shadow-[0_20px_60px_-30px_rgba(26,26,23,0.4)] md:block [animation-delay:150ms]">
        <div className="flex items-center gap-2 text-[12px] font-medium text-accent">
          <GitPullRequestArrow size={14} /> Correctif proposé
        </div>
        <div className="mt-1.5 text-[13px] leading-snug text-ink-2">
          Faire tester le glouton sur un contre-exemple avant tout indice.
        </div>
        <div className="mt-3 flex gap-2">
          <span className="rounded-full bg-ink px-3 py-1 text-[12px] text-paper">Accepter → v2</span>
          <span className="rounded-full border border-line px-3 py-1 text-[12px]">Modifier</span>
        </div>
      </Card>
    </div>
  );
}

const loop = [
  { icon: Wand2, t: "Créer", d: "Vous déposez cours, TD et corrigés. Nous posons les bonnes questions. Votre skill est prêt en 20 minutes." },
  { icon: MessagesSquare, t: "Déployer", d: "Vos élèves ouvrent un lien. Le tuteur les fait chercher, donne des indices gradués, jamais le corrigé." },
  { icon: Eye, t: "Observer", d: "Chaque séance devient des fiches erreurs structurées : notion, type d'erreur, extrait, résolution." },
  { icon: GitPullRequestArrow, t: "Améliorer", d: "Un correctif ciblé vous est proposé. Vous validez : le tuteur passe en v2, et on mesure l'effet." },
];

const compare = [
  { name: "ChatGPT, Claude, Gemini (mode étude)", anchor: false, see: false, loop: false },
  { name: "GPT personnalisé, Gems, MagicSchool", anchor: true, see: false, loop: false },
  { name: "Khanmigo, synthèses Classroom", anchor: "partiel", see: true, loop: false },
  { name: "Boucle", anchor: true, see: true, loop: true },
];

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check size={18} className="mx-auto text-accent" />;
  if (v === false) return <Minus size={18} className="mx-auto text-faint" />;
  return <span className="text-[13px] text-muted">{v}</span>;
}

export default function Home() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-16 md:grid-cols-[1.1fr_1fr] md:pt-24">
          <div className="rise">
            <Eyebrow>Pour les enseignants du supérieur</Eyebrow>
            <h1 className="mt-5 font-serif text-[44px] leading-[1.05] tracking-tight md:text-[60px]">
              Le tuteur IA de votre matière,
              <span className="italic text-accent"> qui apprend des erreurs </span>
              de vos élèves.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2">
              Vous créez votre tuteur en 20 minutes à partir de vos TD. Vos élèves s&apos;entraînent avec lui sans qu&apos;il donne les réponses. Vous voyez leurs erreurs avant le partiel, et chaque correctif que vous validez le rend meilleur.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="/onboarding" size="lg">
                Créer mon tuteur <ArrowRight size={17} />
              </ButtonLink>
              <ButtonLink href="/prof/demo" size="lg" variant="outline">
                Voir un tableau de bord
              </ButtonLink>
            </div>
            <div className="mt-6 text-[13px] text-muted">
              Ou mettez-vous à la place d&apos;un élève :{" "}
              <Link href="/t/demo" className="font-medium text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">
                essayer le tuteur
              </Link>
            </div>
          </div>
          <HeroVisual />
        </section>

        <section className="border-y border-line bg-card">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1fr_1fr_1.2fr] md:items-center">
            <div>
              <div className="font-serif text-5xl text-accent">×2</div>
              <div className="mt-2 text-[14px] leading-relaxed text-ink-2">
                <b>Harvard</b> : un tuteur IA conçu pour guider sans donner la réponse fait apprendre deux fois plus qu&apos;un cours classique.
              </div>
              <div className="mt-1 text-[12px] text-faint">Kestin et al., Scientific Reports, 2025</div>
            </div>
            <div>
              <div className="font-serif text-5xl text-warn">↓</div>
              <div className="mt-2 text-[14px] leading-relaxed text-ink-2">
                <b>Maryland</b> : un tuteur générique déployé auprès de 2 379 étudiants, et des notes finales plus basses.
              </div>
              <div className="mt-1 text-[12px] text-faint">Liu et al., EdWorkingPaper 26-1598, 2026</div>
            </div>
            <div className="md:border-l md:border-line md:pl-10">
              <p className="font-serif text-[26px] leading-snug">
                Ce n&apos;est pas l&apos;outil qui compte. C&apos;est la façon dont il est <span className="italic">conçu</span> et <span className="italic">piloté</span> — par vous.
              </p>
            </div>
          </div>
        </section>

        <section id="produit" className="mx-auto max-w-6xl px-5 py-24">
          <Eyebrow>Ce que vous obtenez</Eyebrow>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight">Trois choses, et un seul effort de votre part : 20 minutes au départ.</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: FileUp,
                tag: "Onboarding guidé",
                title: "Votre skill de matière",
                body: "Vous déposez vos fichiers. Nous en extrayons notions, méthodes et pièges, puis nous vous posons huit questions de pédagogie. Vous repartez avec un tuteur à votre image, testé avant publication.",
                href: "/onboarding",
                cta: "Lancer l'onboarding",
              },
              {
                icon: MessagesSquare,
                tag: "Pour vos élèves",
                title: "Un lien, un tuteur exigeant",
                body: "L'élève cherche d'abord. Indices gradués : la direction, le premier geste, la première ligne. Le corrigé sert à vérifier, jamais à être recopié. Vos notations, vos pièges d'examen.",
                href: "/t/demo",
                cta: "Essayer en élève",
              },
              {
                icon: LayoutDashboard,
                tag: "Pour vous",
                title: "Le tableau de bord de la classe",
                body: "Les fiches erreurs de vos élèves, un rapport agrégé de la semaine, les notions à reprendre en amphi, et des correctifs à valider en un clic pour faire progresser le tuteur.",
                href: "/prof/demo",
                cta: "Ouvrir la démo",
              },
            ].map((b) => (
              <Card key={b.title} className="flex flex-col p-7">
                <div className="flex items-center justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-accent">
                    <b.icon size={20} />
                  </div>
                  <Badge>{b.tag}</Badge>
                </div>
                <h3 className="mt-6 font-serif text-2xl">{b.title}</h3>
                <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-ink-2">{b.body}</p>
                <Link href={b.href} className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-accent hover:gap-2.5 transition-all">
                  {b.cta} <ArrowRight size={15} />
                </Link>
              </Card>
            ))}
          </div>
        </section>

        <section id="boucle" className="bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-paper/50">La boucle</div>
            <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight">
              Les autres outils s&apos;arrêtent au constat. Nous allons jusqu&apos;à l&apos;action mesurée.
            </h2>
            <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 md:grid-cols-4">
              {loop.map((s, i) => (
                <div key={s.t} className="bg-ink p-7">
                  <div className="flex items-center justify-between">
                    <s.icon size={22} className="text-gold" />
                    <span className="font-serif text-paper/30">0{i + 1}</span>
                  </div>
                  <div className="mt-6 font-serif text-2xl">{s.t}</div>
                  <p className="mt-2 text-[14px] leading-relaxed text-paper/70">{s.d}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-2 text-[13px] text-paper/50">
              <Lightbulb size={14} /> Chaque correctif est validé par vous. Le tuteur ne change jamais tout seul.
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24">
          <div className="grid gap-14 md:grid-cols-[1fr_1.3fr]">
            <div>
              <Eyebrow>Pourquoi pas un GPT personnalisé ?</Eyebrow>
              <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight">Un GPT reste tel que vous l&apos;avez écrit. Le vôtre progresse.</h2>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-2">
                Créer un chatbot de cours, tout le monde sait le faire. Ce qui manque : savoir ce que vos élèves ne comprennent pas, et corriger le tuteur en conséquence, sans écrire une ligne de prompt.
              </p>
            </div>
            <Card className="overflow-hidden">
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="border-b border-line text-left text-[12px] text-muted">
                    <th className="p-4 font-medium">Outil</th>
                    <th className="p-4 text-center font-medium">Ancré dans votre cours</th>
                    <th className="p-4 text-center font-medium">Vous voyez les erreurs</th>
                    <th className="p-4 text-center font-medium">Correctif validé et mesuré</th>
                  </tr>
                </thead>
                <tbody>
                  {compare.map((r) => (
                    <tr key={r.name} className={r.name === "Boucle" ? "bg-accent-soft/60 font-medium" : "border-b border-line"}>
                      <td className="p-4">{r.name}</td>
                      <td className="p-4 text-center"><Cell v={r.anchor} /></td>
                      <td className="p-4 text-center"><Cell v={r.see} /></td>
                      <td className="p-4 text-center"><Cell v={r.loop} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24">
          <Card className="grid gap-8 p-8 md:grid-cols-[auto_1fr_1fr_1fr] md:items-start md:p-10">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-accent">
              <ShieldCheck size={22} />
            </div>
            {[
              ["Agrégé par défaut", "Vous voyez des tendances de classe et des extraits anonymisés, jamais en dessous de 5 élèves."],
              ["L'élève garde la main", "Il voit son propre profil d'erreurs. Une séance n'est lisible par vous que s'il la partage."],
              ["Le skill vous appartient", "Il est exportable et fonctionne avec le modèle d'IA choisi par votre établissement."],
            ].map(([t, d]) => (
              <div key={t}>
                <div className="font-medium">{t}</div>
                <div className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{d}</div>
              </div>
            ))}
          </Card>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-20 md:flex-row md:items-center">
            <h2 className="max-w-2xl font-serif text-4xl leading-tight tracking-tight">Votre prochain TD peut avoir son tuteur dès ce soir.</h2>
            <ButtonLink href="/onboarding" size="lg">
              Créer mon tuteur <ArrowRight size={17} />
            </ButtonLink>
          </div>
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-muted">
          <Logo className="text-lg" />
          <span>Hackathon Reply · AI on Campus · 2026</span>
        </div>
      </footer>
    </>
  );
}
