"use client";

import { useLayoutEffect } from "react";
import Link from "./route-link";
import { useLocale } from "@/lib/locale-context";

export function HeroSection() {
  const { dict, locale } = useLocale();

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.lang === locale) delete root.dataset.waitForLocale;
  }, [locale]);

  return (
    <section className="home-hero relative z-10 flex flex-1 items-center justify-center px-6 pt-24 pb-16 text-center">
      <div className="flex min-w-0 flex-col items-center">
        <h1 className="blur-heading hero-name font-normal text-balance">
          <span>{dict.hero.firstName}</span>
          {locale !== "ja" && " "}
          <span>{locale === "ja" && "・"}{dict.hero.lastName}</span>
        </h1>
        <p className="home-subtitle text-muted-foreground text-lg sm:text-xl md:text-2xl max-w-3xl leading-relaxed text-balance mt-7">
          {dict.hero.subtitle}
        </p>
        <div className="home-actions flex flex-wrap items-center justify-center gap-3 mt-10">
          <Link href="/projects"
            className="frosted-glass rounded-full px-7 py-3 text-sm font-medium text-foreground motion-safe:hover:scale-[1.03] motion-safe:active:scale-[.96] transition-transform cursor-pointer"
          >
            {dict.hero.cta}
          </Link>
          <Link href="/reach"
            className="rounded-full bg-white text-black px-7 py-3 text-sm font-medium motion-safe:hover:scale-[1.03] motion-safe:active:scale-[.96] transition-transform cursor-pointer"
          >
            {dict.hero.ctaContact}
          </Link>
        </div>
      </div>
    </section>
  );
}
