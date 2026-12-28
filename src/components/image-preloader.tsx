"use client";

import { useEffect } from "react";
import { cards, work } from "@/data/work";
import { about } from "@/data/site.json";

function preload(src: string, priority: "high" | "low") {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.fetchPriority = priority;
    image.onload = image.onerror = () => resolve();
    image.src = src;
  });
}

async function warmImages() {
  const seen = new Set<string>();
  async function batch(paths: string[], priority: "high" | "low" = "low") {
    const pending = paths.filter(src => {
      if (!src || seen.has(src)) return false;
      seen.add(src);
      return true;
    });
    for (let i = 0; i < pending.length; i += 3) {
      await Promise.all(pending.slice(i, i + 3).map(src => preload(src, priority)));
    }
  }

  for (const [index, item] of cards.entries()) {
    const count = item.webPreview ? 3 : ["mono", "weather"].includes(item.layout) ? 2 : 1;
    const paths = item.images.slice(0, count).map(image => image.thumb || image.src);
    if (item.slug === "artist") paths.push("/thumbs/artist-mobile.webp");
    await batch(paths, index < 2 ? "high" : "low");
  }
  await batch([about.portrait, about.signature]);
  await batch(work.map(item => item.images[0].src));
}

let started = false;

export function ImagePreloader() {
  useEffect(() => {
    if (started) return;
    started = true;
    void warmImages();
  }, []);
  return null;
}
