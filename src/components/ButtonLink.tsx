import Link from "next/link";
import type { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  /** primary: solid lime. secondary: outlined, takes the surrounding text colour. */
  variant?: "primary" | "secondary";
  /** Opens in a new tab. */
  external?: boolean;
  className?: string;
};

const base =
  "group inline-flex h-11 items-center gap-2 rounded-md border px-4 font-display text-[13px] font-extrabold uppercase tracking-tight transition-[background-color,border-color,color] duration-300";

const variants = {
  primary: "border-accent bg-accent text-accent-contrast hover:border-fg hover:bg-fg hover:text-bg",
  secondary: "border-current/25 text-current hover:border-current",
};

export function ButtonLink({ href, children, icon, variant = "secondary", external, className = "" }: ButtonLinkProps) {
  const classes = `${base} ${variants[variant]} ${className}`;
  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
