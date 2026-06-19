import type { ButtonHTMLAttributes, ReactNode } from "react";

type GlassButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  asChild?: false;
};

type GlassAnchorProps = {
  href: string;
  children: ReactNode;
  className?: string;
  target?: string;
  rel?: string;
  "aria-label"?: string;
};

const glassBaseClass =
  "group flex w-full items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left backdrop-blur-[12px] transition-all duration-500 ease-in-out " +
  "border-white/10 bg-white/60 text-slate-800 shadow-[0_8px_32px_rgba(15,23,42,0.08)] " +
  "hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-white/70 hover:shadow-[0_12px_40px_rgba(37,99,235,0.15)] " +
  "dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-50 dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] " +
  "dark:hover:border-blue-400/40 dark:hover:bg-slate-900/70 dark:hover:shadow-[0_12px_40px_rgba(59,130,246,0.2)]";

export function GlassButton({
  children,
  className = "",
  type = "button",
  ...props
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={`${glassBaseClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function GlassLink({
  href,
  children,
  className = "",
  target = "_blank",
  rel = "noopener noreferrer",
  ...props
}: GlassAnchorProps) {
  return (
    <a
      href={href}
      target={target}
      rel={rel}
      className={`${glassBaseClass} ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/60 p-6 backdrop-blur-[12px] shadow-[0_8px_32px_rgba(15,23,42,0.08)] transition-all duration-500 ease-in-out dark:border-white/10 dark:bg-slate-900/60 dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] ${className}`}
    >
      {children}
    </div>
  );
}
