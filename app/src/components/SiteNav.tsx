import Link from "next/link";
import { Logo, ButtonLink } from "./ui";

export default function SiteNav() {
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-white/10 bg-paper/60 pl-5 pr-2 backdrop-blur-xl">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="/prof/demo" className="hidden px-3 text-[14px] text-ink-2 transition-colors hover:text-ink sm:block">
            Voir une démo
          </Link>
          <ButtonLink href="/onboarding" variant="warm" className="h-10 px-5 font-semibold">
            Créer mon tuteur
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
