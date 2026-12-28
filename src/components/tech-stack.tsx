import {
  siAndroid, siDart, siFlutter, siGsap, siJavascript, siKotlin, siLucide,
  siMaterialdesign, siMui, siNextdotjs, siNodedotjs, siOpenjdk, siPayloadcms,
  siPostgresql, siPython, siReact, siRedis, siRive, siSharp, siTailwindcss,
  siThreedotjs, siTypescript, siVitest,
} from "simple-icons";
import {
  ArrowLeftRight, Cable, CloudSun, CodeXml, Dices, HardDrive, Mouse, Network, Terminal, Zap,
} from "lucide-react";

const logos = new Map([
  ["Android", siAndroid],
  ["Dart", siDart],
  ["Flutter", siFlutter],
  ["GSAP", siGsap],
  ["Java", siOpenjdk],
  ["JavaScript", siJavascript],
  ["Kotlin", siKotlin],
  ["Lucide", siLucide],
  ["Material Design", siMaterialdesign],
  ["MUI", siMui],
  ["Next.js", siNextdotjs],
  ["Node.js", siNodedotjs],
  ["Payload CMS", siPayloadcms],
  ["PostgreSQL", siPostgresql],
  ["Python", siPython],
  ["React", siReact],
  ["Redis", siRedis],
  ["Rive", siRive],
  ["Sharp", siSharp],
  ["Tailwind CSS", siTailwindcss],
  ["Three.js", siThreedotjs],
  ["TypeScript", siTypescript],
  ["Vitest", siVitest],
]);

const symbols = new Map([
  ["Herdr", Terminal],
  ["Motion", Zap],
  ["Framer Motion", Zap],
  ["Lenis", Mouse],
  ["TCP", Network],
  ["WebSocket", Cable],
  ["Retrofit", ArrowLeftRight],
  ["OpenWeatherMap", CloudSun],
  ["drand", Dices],
  ["Arweave", HardDrive],
]);

export function TechStack({ language, stack }: { language: string; stack: string[] }) {
  const technologies = new Set([language, ...stack].filter(Boolean));
  return (
    <bdi dir="ltr" className="flex flex-wrap items-center gap-3">
      {Array.from(technologies, (name) => {
        const logo = logos.get(name);
        const Icon = symbols.get(name) ?? CodeXml;
        return (
          <span key={name} title={name} role="img" aria-label={name}>
            {logo ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={logo.path} />
              </svg>
            ) : (
              <Icon size={18} aria-hidden="true" />
            )}
          </span>
        );
      })}
    </bdi>
  );
}
