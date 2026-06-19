"use client";

import { useState } from "react";
import { ContactModal } from "@/components/link-in-bio/ContactModal";
import {
  GlassButton,
  GlassCard,
  GlassLink,
} from "@/components/link-in-bio/GlassButton";
import { useTheme } from "@/components/link-in-bio/ThemeProvider";
import {
  ExternalLinkIcon,
  BlogIcon,
  GithubIcon,
  HomeIcon,
  LinkedinIcon,
  MailIcon,
  MoonIcon,
  PortfolioIcon,
  SunIcon,
} from "@/components/ui/Icons";
import {
  interests,
  profile,
  projects,
  socialLinks,
  type SocialLink,
} from "@/content/link-in-bio";

function SocialIcon({ icon }: { icon: SocialLink["icon"] }) {
  const className = "h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400";

  switch (icon) {
    case "home":
      return <HomeIcon className={className} />;
    case "blog":
      return <BlogIcon className={className} />;
    case "github":
      return <GithubIcon className={className} />;
    case "linkedin":
      return <LinkedinIcon className={className} />;
    case "mail":
      return <MailIcon className={className} />;
    case "portfolio":
      return <PortfolioIcon className={className} />;
  }
}

export function LinkInBioPage() {
  const { theme, toggleTheme } = useTheme();
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="relative min-h-full overflow-hidden bg-gradient-to-br from-indigo-100 via-slate-100 to-slate-50 text-slate-800 transition-[background] duration-700 ease-in-out dark:from-slate-950 dark:via-indigo-950 dark:to-slate-900 dark:text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-700 ease-in-out"
      >
        <div className="absolute -left-16 top-10 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl dark:bg-blue-500/20" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-500/15" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-[480px] flex-col px-5 py-8 sm:py-12">
        <header className="mb-8 flex items-center justify-between">
          <p className="text-sm font-medium tracking-[0.2em] text-slate-600 uppercase dark:text-slate-300">
            My Home
          </p>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            className="rounded-2xl border border-white/10 bg-white/60 p-3 backdrop-blur-[12px] transition-all duration-500 ease-in-out hover:border-blue-500/30 hover:bg-white/70 dark:bg-slate-900/60 dark:hover:border-blue-400/40 dark:hover:bg-slate-900/70"
          >
            {theme === "light" ? (
              <MoonIcon className="h-5 w-5 text-blue-600" />
            ) : (
              <SunIcon className="h-5 w-5 text-blue-400" />
            )}
          </button>
        </header>

        <main className="flex flex-1 flex-col gap-6">
          <GlassCard className="text-center">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl font-semibold text-white shadow-lg">
              {profile.avatarInitials}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-50">
              {profile.name}
            </h1>
            <p className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">
              {profile.title}
            </p>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {profile.tagline}
            </p>
          </GlassCard>

          <GlassCard>
            <h2 className="mb-3 text-sm font-semibold tracking-[0.15em] text-blue-600 uppercase dark:text-blue-400">
              About
            </h2>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              {profile.bio}
            </p>
          </GlassCard>

          <section aria-label="Links" className="space-y-3">
            {socialLinks.map((link) => (
              <GlassLink
                key={link.id}
                href={link.href}
                aria-label={link.label}
                target={link.icon === "mail" ? undefined : "_blank"}
                rel={link.icon === "mail" ? undefined : "noopener noreferrer"}
              >
                <span className="flex items-center gap-3">
                  <SocialIcon icon={link.icon} />
                  <span className="font-medium">{link.label}</span>
                </span>
                {link.icon !== "mail" && (
                  <ExternalLinkIcon className="h-4 w-4 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                )}
              </GlassLink>
            ))}

            <GlassButton
              type="button"
              onClick={() => setContactOpen(true)}
              className="font-medium text-blue-600 dark:text-blue-400"
            >
              <span className="flex items-center gap-3">
                <MailIcon className="h-5 w-5 shrink-0" />
                Email Me
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Let&apos;s talk
              </span>
            </GlassButton>
          </section>

          <section aria-label="Interests" className="space-y-3">
            <h2 className="px-1 text-sm font-semibold tracking-[0.15em] text-blue-600 uppercase dark:text-blue-400">
              Interests
            </h2>
            {interests.map((item) => (
              <GlassCard key={item.id}>
                <h3 className="font-semibold text-slate-800 dark:text-slate-50">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </GlassCard>
            ))}
          </section>

          <section aria-label="Projects" className="space-y-3">
            <h2 className="px-1 text-sm font-semibold tracking-[0.15em] text-blue-600 uppercase dark:text-blue-400">
              Projects
            </h2>
            {projects.map((item) => (
              <GlassCard key={item.id}>
                <h3 className="font-semibold tracking-wide text-slate-800 dark:text-slate-50">
                  {item.company}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </GlassCard>
            ))}
          </section>

          <GlassCard className="text-center">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-50">
              Let&apos;s work together!
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Email me and let&apos;s talk.
            </p>
            <GlassButton
              type="button"
              onClick={() => setContactOpen(true)}
              className="mt-4 justify-center font-medium text-blue-600 dark:text-blue-400"
            >
              <MailIcon className="h-5 w-5 shrink-0" />
              Email Me
            </GlassButton>
          </GlassCard>
        </main>

        <footer className="mt-10 space-y-1 text-center text-xs text-slate-500 dark:text-slate-400">
          <p>{profile.email}</p>
          <p>
            © {new Date().getFullYear()} {profile.name}. Programmer.
          </p>
        </footer>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
