"use client";

import { ProgressiveImage as Image } from "./progressive-image";
import Link from "./route-link";
import { ArrowUpRight, Smartphone, Layers, Monitor, PenTool } from "lucide-react";
import { useLocale } from "@/lib/locale-context";

const icons = [Smartphone, Monitor, Layers, PenTool];
import data from "@/data/site.json";
const { tools } = data.about;

export function AboutPage() {
  const { dict } = useLocale();
  return (
    <section className="about-page page-in w-full mx-auto max-w-5xl px-6 sm:px-10 pt-28 sm:pt-36 pb-20">
      <div className="flex flex-col-reverse md:flex-row justify-between items-start md:items-center gap-8">
        <h1 className="blur-heading text-6xl sm:text-8xl leading-tight">{dict.about.title}</h1>
        <div dir="ltr" className="flex items-center ps-1">
          <Image src={data.about.portrait} width={160} height={160} unoptimized alt={dict.hero.firstName + " " + dict.hero.lastName}
            className="size-28 sm:size-40 object-cover -rotate-6 rounded-2xl ring-4 ring-white/15 shadow-xl" />
          <Image src={data.about.signature} width={120} height={120} alt="" unoptimized
            className="size-20 sm:size-28 -ms-5 mt-8 rotate-6 rounded-xl ring-4 ring-white/15 shadow-xl" />
        </div>
      </div>
      <div className="mt-12 grid md:grid-cols-2 gap-12 lg:gap-20 border-t border-white/20 pt-10">
        <div>
          <p className="text-2xl sm:text-[28px] leading-9 sm:leading-10 text-pretty">{dict.about.p1}</p>
          <p className="mt-6 text-white/75 leading-7 text-pretty">{dict.about.p2}</p>
          <div className="bio-actions flex gap-4 flex-wrap items-center mt-8">
            <Link className="inline-flex items-center gap-2 bg-white text-black py-3 px-5 rounded-full hover:bg-blue-100 text-sm" href="/reach">{dict.hero.ctaContact}<ArrowUpRight size={16}/></Link>
            <Link className="text-sm hover:underline underline-offset-4 py-3" href="/projects">{dict.hero.cta}</Link>
          </div>
        </div>
        <div>
          <h2 className="blur-heading text-4xl mb-2">{dict.about.focusAreas}</h2>
          <ul className="divide-y divide-white/12">
            {dict.about.areas.map((area, i) => {
              const Icon = icons[i];
              return (
                <li key={area} className="flex items-start gap-4 py-4">
                  <Icon className="text-teal-200/80 mt-1 shrink-0" size={20} />
                  <div>
                    <h3 className="text-base leading-6">{area}</h3>
                    <p className="mt-1 text-sm leading-6 text-white/65"><bdi dir="ltr">{tools[i].join(" · ")}</bdi></p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
