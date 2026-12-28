import data from "./site.json";
import repos from "./projects.json";

// Lift the project hue into a readable pastel on dark surfaces.
function palette(color: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const min = Math.min(...rgb);
  const spread = Math.max(24, Math.max(...rgb) - min);
  const tint = rgb.map((n) => Math.round(166 + (86 * (n - min)) / spread));
  return {
    "--project": color,
    "--accent": "rgb(" + tint.join(" ") + ")",
  } as React.CSSProperties;
}

export const labels = data.labels;
export const cards = data.projects
  .filter((p) => p.status !== "hidden")
  .map((p) => ({
    ...p,
    palette: palette(p.color),
    webPreview: p.layout === "windows",
    screens: p.images.map((image) => image.alt),
    repo: p.github
      ? (repos.find((r) => r.html_url === p.github) ?? {
          html_url: p.github,
          stargazers_count: 0,
          forks_count: 0,
          archived: false,
        })
      : undefined,
  }));
export const work = cards.filter((p) => p.status === "published");
export type Work = (typeof cards)[number];
