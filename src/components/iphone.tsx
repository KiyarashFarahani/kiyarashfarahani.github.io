import styles from "./iphone.module.css";
import { useId } from "react";

type App = "mono" | "weather" | "artist";

// Match the edges of each app screen where the native status bar is cropped.
const edges = {
  artist: [["#111827", "#182437", "#0c101a"]],
  mono: [
    ["#929bd0", "#747eaa", "#212126"],
    ["#151519", "#151519", "#202026"],
  ],
  weather: [
    ["#162e54", "#12294f", "#101936"],
    ["#40acff", "#35abff", "#416de1"],
  ],
};


import { thumbnails } from "./progressive-image";

export function IPhone({ app, index, src }: { src: string; app: App; index: number }) {
  const id = useId();
  const [left, right, bottom] = edges[app][index];

  return (
    <svg className={styles.device} viewBox="0 0 440 900" aria-hidden="true">
      <defs>
        <linearGradient id={id + "metal"} x1="0" x2="0.14" y1="0" y2="1">
          <stop stopColor="#51515b" />
          <stop offset=".04" stopColor="#eeeef4" />
          <stop offset=".1" stopColor="#74747e" />
          <stop offset=".22" stopColor="#dedde3" />
          <stop offset=".52" stopColor="#82828a" />
          <stop offset=".86" stopColor="#44444e" />
          <stop offset=".96" stopColor="#d6d6de" />
          <stop offset="1" stopColor="#555562" />
        </linearGradient>
        <linearGradient id={id + "bar"}>
          <stop stopColor={left} />
          <stop offset="1" stopColor={right} />
        </linearGradient>
        <linearGradient id={id + "shine"} x1="0" y1="0" x2="1" y2=".08">
          <stop stopColor="#414145" />
          <stop offset=".5" stopColor="#737378" />
          <stop offset="1" stopColor="#414145" />
        </linearGradient>
        <clipPath id={id + "screen"}>
          <rect x="22" y="21" width="396" height="858" rx="57" />
        </clipPath>
        <clipPath id={id + "content"}>
          <rect x="22" y="82" width="396" height="775" />
        </clipPath>
      </defs>

      <g fill={`url(#${id}metal)`} stroke="#393940" strokeWidth="1.5">
        <rect x="1" y="163" width="11" height="37" rx="4" />
        <rect x="1" y="235" width="11" height="70" rx="4" />
        <rect x="1" y="324" width="11" height="70" rx="4" />
        <rect x="428" y="265" width="11" height="112" rx="4" />
        <rect x="6" y="2" width="428" height="896" rx="76" />
      </g>
      <rect x="11" y="7" width="418" height="886" rx="71" fill="#060608" stroke="#26262e" strokeWidth="2" />
      <rect x="181" y="10" width="78" height="4" rx="2" fill="#292930" />
      <g clipPath={`url(#${id}screen)`}>
        <rect width="440" height="900" fill={bottom} />
        <rect width="440" height="84" fill={`url(#${id}bar)`} />
        <g clipPath={`url(#${id}content)`}>
          <rect x="22" y="82" width="396" height="775" fill="#414145" />
          <rect className="screen-shimmer" y="82" width="220" height="775" fill={`url(#${id}shine)`} />
        </g>
        {[thumbnails.get(src), src].filter(Boolean).map((url) => (
        <image key={url} href={url} style={{ opacity: 0, transition: "opacity 400ms" }} onLoad={event => { event.currentTarget.style.opacity = "1"; event.currentTarget.parentElement?.querySelector(".screen-shimmer")?.setAttribute("display", "none") }} x="22" y={app === "artist" ? 82 : 33} width="396" height={app === "artist" ? 775 : 824}
          preserveAspectRatio="none" clipPath={`url(#${id}content)`} />
        ))}
        <rect x="157" y="32" width="126" height="37" rx="18.5" fill="#000" />
        <circle cx="264" cy="50" r="7" fill="#10111a" />
        <circle cx="265" cy="49" r="3" fill="#26294a" />
        <g fill="white">
          <text x="74" y="58" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="700">9:41</text>
          <path d="M302 57v-5h3v5zm5 0v-8h3v8zm5 0V46h3v11zm5 0V43h3v14z" />
          <path d="M324 47q10-9 20 0l-2.5 2.5q-7.5-6.5-15 0zm4 4q6-5.5 12 0l-2.5 2.5q-3.5-3-7 0zm3.5 4q2.5-2 5 0l-2.5 3z" />
          <rect x="348" y="44" width="25" height="13" rx="4" fill="none" stroke="white" opacity=".7" />
          <rect x="350" y="46" width="21" height="9" rx="2" />
          <rect x="375" y="48" width="2" height="5" rx="1" />
          <rect x="151" y="865" width="138" height="5" rx="2.5" />
        </g>
      </g>
    </svg>
  );
}
