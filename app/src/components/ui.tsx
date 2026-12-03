import Link from "next/link";
import type { ReactNode, ButtonHTMLAttributes } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

// Marque : un anneau, et un koï (point vermillon) qui en fait le tour.
export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <g>
        <path d="M16 5 a11 11 0 0 1 11 11" fill="none" stroke="#ff4f1f" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="27" cy="16" r="3" fill="#ff4f1f" />
        <animateTransform attributeName="transform" type="rotate" from="0 16 16" to="360 16 16" dur="7s" repeatCount="indefinite" />
      </g>
      <circle cx="16" cy="16" r="2.2" fill="#c6ff3d" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={cx("flex items-center gap-2 font-serif text-[19px] text-ink", className)}>
      <LogoMark />
      <span>
        boucle<span className="text-koi">.</span>
      </span>
    </Link>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "warm"; size?: "sm" | "md" | "lg" };

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97] cursor-pointer";
const btnVariant = {
  primary: "bg-ink text-paper hover:bg-accent hover:shadow-[0_0_40px_-8px_#c6ff3d]",
  warm: "bg-koi text-paper hover:bg-[#ff7447] hover:shadow-[0_0_40px_-8px_#ff4f1f]",
  outline: "border border-line-2 bg-card/60 text-ink backdrop-blur hover:border-ink",
  ghost: "text-ink-2 hover:bg-white/5",
};
const btnSize = { sm: "h-8 px-3.5 text-[13px]", md: "h-10 px-5 text-sm", lg: "h-12 px-7 text-[15px]" };

export function Button({ variant = "primary", size = "md", className, ...p }: BtnProps) {
  return <button className={cx(btnBase, btnVariant[variant], btnSize[size], className)} {...p} />;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: BtnProps["variant"];
  size?: BtnProps["size"];
  className?: string;
}) {
  return (
    <Link href={href} className={cx(btnBase, btnVariant[variant], btnSize[size], className)}>
      {children}
    </Link>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("spot rounded-2xl border border-line bg-card", className)}>{children}</div>;
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "accent" | "warn" | "gold" | "blue"; className?: string }) {
  const tones = {
    neutral: "bg-white/[0.07] text-ink-2",
    accent: "bg-accent-soft text-accent",
    warn: "bg-warn-soft text-warn",
    gold: "bg-gold-soft text-gold",
    blue: "bg-blue-soft text-blue",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium", tones[tone], className)}>{children}</span>;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("font-mono text-[11.5px] uppercase tracking-[0.18em] text-muted", className)}>{children}</div>;
}

// Rend un texte avec **gras** et retours à la ligne, sans HTML brut.
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cx("prose-tutor whitespace-pre-wrap", className)}>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>
      )}
    </div>
  );
}
