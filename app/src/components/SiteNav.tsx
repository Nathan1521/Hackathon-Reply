import Link from "next/link";
import { Logo, ButtonLink } from "./ui";
import { Scramble } from "./fx/Motion";

const links = [
  ["/#produit", "Produit"],
  ["/#boucle", "La boucle"],
  ["/t/demo", "Côté élève"],
  ["/prof/demo", "Côté prof"],
];

export default function SiteNav() {
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-white/10 bg-paper/55 pl-5 pr-2 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-xl">
        <Logo />
        <nav className="hidden items-center gap-7 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-2 md:flex">
          {links.map(([h, l]) => (
            <Link key={h} href={h} className="transition-colors hover:text-accent">
              <Scramble text={l} />
            </Link>
          ))}
        </nav>
        <ButtonLink href="/onboarding" size="sm" className="h-10 px-4">
          Créer mon tuteur
        </ButtonLink>
      </div>
    </header>
  );
}
