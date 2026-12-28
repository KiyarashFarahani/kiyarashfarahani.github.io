// Run after replacing screenshots or adding translated copy. Requires fonttools with Brotli.
import { execFileSync } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const site = await readFile("src/data/site.json", "utf8");
const text = site + "日本語 فارسی キヤラシュ・ファラハニ";
for (const font of ["DelaGothicOne/DelaGothicOne-Regular", "NotoSansJP/NotoSansJP-Variable", "Vazirmatn/Vazirmatn"]) {
  const file = "public/fonts/" + font;
  execFileSync("pyftsubset", [file + ".ttf", "--flavor=woff2", "--output-file=" + file + ".woff2",
    "--unicodes=U+0000-00FF,U+0600-06FF,U+2000-206F", "--text=" + [...new Set(text)].join("")]);
}

await mkdir("public/thumbs", { recursive: true });
for (const project of JSON.parse(site).projects) {
  const phone = ["mono", "weather"].includes(project.layout);
  const width = phone ? 336 : project.layout === "windows" ? 640 : 896;
  for (const { src, thumb } of project.images) {
    if (!thumb || !thumb.startsWith("/thumbs/")) continue;
    const image = sharp("public" + src).resize({ width, withoutEnlargement: true });
    if (thumb.endsWith(".avif")) {
      await image.avif({ quality: 65, chromaSubsampling: "4:4:4" }).toFile("public" + thumb);
    } else {
      await image.webp({ quality: 82 }).toFile("public" + thumb);
    }
  }
}
