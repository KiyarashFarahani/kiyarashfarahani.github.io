// Run after replacing screenshots or adding translated copy. Requires fonttools with Brotli.
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir } from "node:fs/promises";
import sharp from "sharp";

const text = await readFile("src/data/site.json", "utf8") + "日本語 فارسی キヤラシュ・ファラハニ";
for (const font of ["DelaGothicOne/DelaGothicOne-Regular", "NotoSansJP/NotoSansJP-Variable", "Vazirmatn/Vazirmatn"]) {
  const file = "public/fonts/" + font;
  execFileSync("pyftsubset", [file + ".ttf", "--flavor=woff2", "--output-file=" + file + ".woff2",
    "--unicodes=U+0000-00FF,U+0600-06FF,U+2000-206F", "--text=" + [...new Set(text)].join("")]);
}

await mkdir("public/thumbs", { recursive: true });
for (const name of await readdir("public/work")) {
  if (!name.endsWith(".webp")) continue;
  const phone = /^(mono|weather)/.test(name);
  if (!phone && !/^(arsoun|animator|telegram-wrapped)/.test(name) && !name.endsWith("0.webp")) continue;
  if (phone && name.endsWith("2.webp")) continue;
  const width = phone ? 336 : /^(arsoun|animator|telegram-wrapped)/.test(name) ? 640 : 896;
  await sharp("public/work/" + name).resize({width, withoutEnlargement: true})
    .webp({quality: 82}).toFile("public/thumbs/" + name);
}
