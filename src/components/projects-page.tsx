"use client";

import { useEffect } from "react";
import { TechStack } from "./tech-stack";
import { IPhone } from "./iphone";
import "./project-cards.css";
import styles from "./web-preview.module.css";
import { useSearchParams } from "next/navigation";
import { ProgressiveImage as Image } from "./progressive-image";
import Link from "./route-link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { cards, labels, type Work } from "@/data/work";

// Start evaluating the detail chunk while the card is still interactive.
// Next's route prefetch can cache the payload without executing its modules.
function prepareDetail() {
  void import("./project-detail").catch(() => {
    // Navigation can retry a failed chunk load.
  });
}

export function Artwork({
  item,
  hero = false,
}: {
  item: Work;
  hero?: boolean;
}) {
  const preview = (index: number) =>
    (!hero && item.images[index].thumb) || item.images[index].src;
  return (
    <div
      aria-hidden={!hero}
      role={hero ? "img" : undefined}
      aria-label={hero ? item.images[0].alt : undefined}
      data-hero={hero || undefined}
      className="artwork"
      data-project={item.slug}
      style={{ backgroundColor: item.color }}
      dir="ltr"
    >
      {item.webPreview ? (
        <div className={styles.composition}>
          {item.screens.slice(0, hero ? 1 : 3).map((_, i) => (
            <div className={styles.window} key={i}>
              <Image
                loading={hero ? "eager" : "lazy"}
                src={preview(i)}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ))}
        </div>
      ) : item.layout === "othello" ? (
        <svg
          viewBox="0 0 320 320"
          className="absolute inset-0 m-auto h-4/5 rounded-xl shadow-xl"
        >
          <defs>
            <pattern
              id="cells"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <rect
                width="40"
                height="40"
                fill="#126348"
                stroke="#092e2a"
                strokeWidth="2"
              />
            </pattern>
          </defs>
          <rect width="320" height="320" fill="url(#cells)" />
          {[140, 180].flatMap((x) =>
            [140, 180].map((y) => (
              <circle
                key={x + "-" + y}
                cx={x}
                cy={y}
                r={17}
                fill={x === y ? "#fff" : "#10171b"}
              />
            )),
          )}
        </svg>
      ) : item.layout === "mono" || item.layout === "weather" ? (
        <>
          <IPhone app={item.layout} index={0} src={preview(0)} />
          {!hero && <IPhone app={item.layout} index={1} src={preview(1)} />}
        </>
      ) : (
        <>
          <div className="still">
            <Image
              loading={hero ? "eager" : "lazy"}
              src={preview(0)}
              alt=""
              fill
              unoptimized
              className="object-contain"
            />
          </div>
          {item.slug === "artist" && !hero && (
            <IPhone app="artist" index={0} src="/thumbs/artist-mobile.avif" />
          )}
        </>
      )}
    </div>
  );
}

export function GitHubStars({ count }: { count: number }) {
  const { locale } = useLocale();
  if (!count) return null;
  const number = count.toLocaleString(locale);
  return (
    <span className="text-white/70">
      {locale === "fa"
        ? number + " ستاره در گیت‌هاب"
        : locale === "ja"
          ? "GitHub スター " + number
          : number + (count === 1 ? " GitHub star" : " GitHub stars")}
    </span>
  );
}

export function SelectedProjects() {
  return <ProjectsPage group={useSearchParams().get("group") ?? undefined} />;
}

export function ProjectsPage({ group }: { group?: string }) {
  const { dict, locale } = useLocale();
  useEffect(() => {
    if (!window.requestIdleCallback) return;
    const task = window.requestIdleCallback(prepareDetail);
    return () => window.cancelIdleCallback(task);
  }, []);

  const selected = group === "other" ? "other" : "web";
  const visible = cards.filter((item) => item.group === selected);

  return (
    <section className="project-index intro w-full max-w-6xl mx-auto px-5 sm:px-10 pt-28 sm:pt-36 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
        <h1 className="blur-heading text-6xl sm:text-8xl">
          {dict.projects.title}
        </h1>
        <div className="flex gap-1 p-1 rounded-full bg-black/40 backdrop-blur-md shadow-[0_4px_16px_rgba(0,0,0,0.2)] sm:mb-2">
          {(["web", "other"] as const).map((value) => (
            <Link
              key={value}
              scroll={false}
              href={value === "web" ? "/projects" : "/projects?group=other"}
              aria-current={selected === value ? "true" : undefined}
              className="rounded-full px-5 py-3 text-sm hover:bg-white/10 aria-current:bg-white aria-current:text-black transition-colors"
            >
              {dict.projects[value]}
            </Link>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-5 sm:gap-6" key={selected}>
        {visible.map((item, index) => {
          const content = (
            <>
              <Artwork item={item} />
              <div className="project-caption">
                <div>
                  <h2
                    dir="ltr"
                    className="blur-heading leading-tight text-balance"
                  >
                    {item.title}
                  </h2>
                  <p className="text-sm text-white/75 mt-1 text-pretty">
                    {item[locale][0]}
                  </p>
                </div>
                {item.status === "soon" ? (
                  <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs">
                    {labels[locale].comingSoon}
                  </span>
                ) : (
                  <span className="project-arrow">
                    <ArrowUpRight size={20} />
                  </span>
                )}
              </div>
              <p className="project-tech">
                <TechStack stack={item.stack} language={item.language} />
                {item.repo && (
                  <GitHubStars count={item.repo.stargazers_count} />
                )}
              </p>
            </>
          );
          return (
            <article
              className="work-tile"
              key={item.slug}
              style={{
                ...item.palette,
                animationDelay: 160 + 80 * Math.min(index, 3) + "ms",
              }}
            >
              {item.status === "soon" ? (
                <div className="tile-body">{content}</div>
              ) : (
                <Link
                  className="group tile-body"
                  onPointerEnter={prepareDetail}
                  onFocus={prepareDetail}
                  onTouchStart={prepareDetail}
                  href={`/projects/${item.slug}`}
                >
                  {content}
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
