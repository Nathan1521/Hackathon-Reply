import Link from "next/link";
import { Logo, ButtonLink } from "./ui";

export default function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-7 text-[14px] text-ink-2 md:flex">
          <Link href="/#produit" className="hover:text-ink">Produit</Link>
          <Link href="/#boucle" className="hover:text-ink">La boucle</Link>
          <Link href="/t/demo" className="hover:text-ink">Essayer en élève</Link>
          <Link href="/prof/demo" className="hover:text-ink">Tableau de bord démo</Link>
        </nav>
        <ButtonLink href="/onboarding" size="sm">Créer mon tuteur</ButtonLink>
      </div>
    </header>
  );
}
