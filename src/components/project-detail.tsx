"use client";

import { Gallery } from "./gallery";
import Link from "./route-link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Box,
  Braces,
  CodeXml,
  Database,
  Layers,
  Smartphone,
  Terminal,
  Wind,
  CloudSun,
  Network,
  Server,
  FileCode,
  Zap,
  Move,
  Coffee,
  Triangle,
  Feather,
} from "lucide-react";
import { labels, work } from "@/data/work";
import { useLocale } from "@/lib/locale-context";

const icons: Record<string, typeof Box> = {
  TypeScript: FileCode,
  JavaScript: Braces,
  Python: Terminal,
  React: Atom,
  "Three.js": Box,
  "Next.js": Triangle,
  "Payload CMS": Layers,
  PostgreSQL: Database,
  Redis: Server,
  Herdr: Terminal,
  GSAP: Zap,
  Motion: Move,
  "Framer Motion": Move,
  Lenis: Wind,
  Flutter: Feather,
  Dart: CodeXml,
  Java: Coffee,
  TCP: Network,
  Kotlin: CodeXml,
  Android: Smartphone,
  Retrofit: Network,
  OpenWeatherMap: CloudSun,
};

export function ProjectDetail({ index }: { index: number }) {
  const { locale, dict } = useLocale();
  const copy = labels[locale];
  const item = work[index];
  const next = work[(index + 1) % work.length];
  const repo = item.repo;

  return (
    <article
      style={item.palette}
      className="project-page page-in mx-auto w-full max-w-6xl px-6 sm:px-10 pt-28 sm:pt-36 pb-16"
    >
      <Link
        href={item.group === "other" ? "/projects?group=other" : "/projects"}
        className="inline-flex items-center gap-2 text-white/75 hover:text-white"
      >
        <ArrowLeft size={17} className="rtl:rotate-180" /> {dict.nav.projects}
      </Link>
      <Gallery item={item}>
        <div className="project-summary min-w-0">
          <h1
            className="blur-heading text-[clamp(2.75rem,5vw,4.5rem)] leading-[1.04] text-balance [overflow-wrap:anywhere]"
            dir="ltr"
          >
            {item.title}
          </h1>
          <p className="text-white/75 leading-7 text-pretty mt-4">
            {item[locale][1] || item[locale][0]}
          </p>
          <ul aria-label={copy.built} className="flex flex-wrap gap-2 mt-6">
            {item.stack.filter(Boolean).map((tech) => {
              const Icon = icons[tech.trim()] || CodeXml;
              return (
                <li
                  key={tech}
                  dir="ltr"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white/[.06] ring-1 ring-inset ring-white/10 text-xs text-white/85"
                >
                  <Icon
                    size={16}
                    aria-hidden
                    className="text-[var(--accent)]"
                  />
                  {tech}
                </li>
              );
            })}
          </ul>
          {(item.site || item.backend || repo) && (
            <div className="flex flex-wrap items-center gap-3 mt-8 text-sm">
              {[
                [item.site, copy.site],
                [repo?.html_url, copy.source],
                [item.backend, copy.backend],
              ].map(
                ([url, label]) =>
                  url && (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full py-3 px-5 bg-white/10 hover:bg-white/20 first:bg-white first:text-black first:hover:bg-[var(--accent)] transition-colors"
                    >
                      {label}
                      <ArrowUpRight size={16} aria-hidden />
                    </a>
                  ),
              )}
              {repo?.archived && dict.projects.archived}
            </div>
          )}
        </div>
      </Gallery>
      <Link
        href={"/projects/" + next.slug}
        className="mt-16 border-t border-white/20 pt-6 flex items-center gap-4 hover:text-blue-200"
      >
        {copy.next} <bdi className="ms-auto text-2xl">{next.title}</bdi>{" "}
        <ArrowRight className="rtl:rotate-180" />
      </Link>
    </article>
  );
}
