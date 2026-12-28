"use client";

import { stagePage } from "./route-motion";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useTransition, type ComponentProps } from "react";

let committed: (() => void) | undefined;
let clearStage: (() => void) | undefined;
let current: ViewTransition | undefined;
let origin: { slug: string; top: number } | undefined;

export function RouteObserver() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    committed?.();
  }, [pathname]);
  useLayoutEffect(() => {
    // Capture the outgoing hero before Next handles the history change.
    // The browser already moved the history cursor, so leave routing to Next.
    function onHistory(event: PopStateEvent) {
      if (!event.isTrusted) return;
      const slug =
        document.querySelector<HTMLElement>("[data-hero]")?.dataset.project;
      const from = "/projects/" + slug;
      const to = location.pathname.replace(/\/$/, "");
      if (
        !slug ||
        to !== "/projects" ||
        !document.startViewTransition ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      // Next can replace the hero synchronously. Deliver the same history
      // state after the browser has taken the outgoing snapshot.
      event.stopImmediatePropagation();
      const destination = location.href;
      // Native scroll restoration happens after popstate but before paint.
      const heroTop = window.scrollY;
      const frame = requestAnimationFrame(() => {
        if (location.href === destination)
          window.scrollTo({ top: heroTop, behavior: "instant" });
      });
      transitionTo(from, to, () => {
        if (location.href !== destination) return;
        cancelAnimationFrame(frame);

        window.dispatchEvent(
          new PopStateEvent("popstate", { state: event.state }),
        );
      });
    }
    window.addEventListener("popstate", onHistory, true);
    return () => window.removeEventListener("popstate", onHistory, true);
  }, []);
  useLayoutEffect(() => {
    // Finish a delayed entrance once. Removing its animation on focus would
    // restart it on blur, including when a dialog restores focus.
    function reveal(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const group = event.target.closest(
        "header nav, .home-actions, .work-tile, .intro-actions, .project-summary, .about-page, [data-slide]",
      );
      group?.getAnimations({ subtree: true }).forEach((animation) => {
        if (
          animation instanceof CSSAnimation &&
          [
            "arrive",
            "dock-in",
            "lift-in",
            "glide",
            "rise-in",
            "raise-panel",
          ].includes(animation.animationName)
        ) {
          animation.finish();
        }
      });
    }
    document.addEventListener("focusin", reveal);
    return () => document.removeEventListener("focusin", reveal);
  }, []);
  return null;
}

function markArtwork(slug: string) {
  const art = document.querySelector<HTMLElement>(
    `[data-project="${CSS.escape(slug)}"]`,
  );
  if (art) art.dataset.morph = "";
  return art;
}

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export default function RouteLink({ href, ...props }: Props) {
  const router = useRouter();
  const [pending, startNavigation] = useTransition();
  return (
    <Link
      {...props}
      href={href}
      data-pending={pending || undefined}
      onNavigate={(event) => {
        const from = location.pathname.replace(/\/$/, "");
        const to = href.split("?")[0].replace(/\/$/, "");
        if (from === to) return;
        event.preventDefault();
        if (
          !document.startViewTransition ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          startNavigation(() => router.push(href));
          return;
        }

        // Paint pending feedback into the outgoing snapshot. React keeps
        // it active until the router finishes, even after the snapshot timeout.
        let release!: () => void;
        const snapshot = new Promise<void>((resolve) => {
          release = resolve;
        });
        flushSync(() => {
          startNavigation(async () => {
            await snapshot;
            startNavigation(() => router.push(href, { scroll: false }));
          });
        });
        transitionTo(from, to, release);
      }}
    />
  );
}

function transitionTo(from: string, to: string, navigate?: () => void) {
  current?.skipTransition();
  clearStage?.();
  clearStage = undefined;
  document
    .querySelectorAll("[data-morph]")
    .forEach((node) => node.removeAttribute("data-morph"));
  committed?.();
  const opening = from === "/projects" && to.startsWith("/projects/");
  const closing = to === "/projects" && from.startsWith("/projects/");
  const slug = opening ? to.split("/")[2] : closing ? from.split("/")[2] : "";
  const before = slug && markArtwork(slug);
  if (opening) origin = { slug, top: window.scrollY };
  const root = document.documentElement;
  root.dataset.routing = before ? "project" : "page";

  // History traversal can commit synchronously before the snapshot callback.
  const destination = new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      if (committed === finish) committed = undefined;
      resolve();
    };
    const timer = setTimeout(finish, 900);
    committed = finish;
  });
  // Capture the new layout only after Next has committed the destination.
  const transition = document.startViewTransition(async () => {
    // This document now uses route snapshots. Keep initial-load entrances
    // off even when the snapshot ends or a Suspense boundary resolves late.
    root.dataset.clientNavigation = "";
    navigate?.();
    await destination;
    if (current !== transition) return;
    window.scrollTo({
      top: closing && origin?.slug === slug ? origin.top : 0,
      behavior: "instant",
    });
    const after = before && markArtwork(slug);
    if (after && closing && origin?.slug !== slug)
      after.scrollIntoView({ block: "center" });
    const image = after && after.querySelector("img");
    if (image && !image.complete) {
      await Promise.race([
        image.decode().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 120)),
      ]);
    }
    if (current === transition && location.pathname.replace(/\/$/, "") === to) {
      clearStage = stagePage();
    }
  });
  current = transition;
  void transition.ready.then(() => {
    if (before && current === transition) animateArtwork();
  }).catch(() => {});
  void transition.finished.finally(() => {
    if (current !== transition) return;
    document
      .querySelectorAll("[data-morph]")
      .forEach((node) => node.removeAttribute("data-morph"));
    clearStage?.();
    clearStage = undefined;
    delete root.dataset.routing;
    current = undefined;
  });
}

// Keep each snapshot at its final layout size. Resizing the live image on
// every frame can shift its crop as the browser rounds fractional pixels.
function animateArtwork() {
  for (const animation of document.getAnimations()) {
    const effect = animation.effect;
    if (!(effect instanceof KeyframeEffect)) continue;
    if (
      effect.pseudoElement !== "::view-transition-group(cover)" &&
      effect.pseudoElement !== "::view-transition-group(artwork)"
    ) continue;

    const frames = effect.getKeyframes();
    if (frames.length !== 2) continue;
    const [from, to] = frames;
    const width = parseFloat(String(to.width));
    const height = parseFloat(String(to.height));
    const scaleX = parseFloat(String(from.width)) / width;
    const scaleY = parseFloat(String(from.height)) / height;
    if (!Number.isFinite(scaleX) || !Number.isFinite(scaleY)) continue;

    // Keep the pivot at the center when replacing the browser's size animation.
    const start = new DOMMatrix(String(from.transform)).scale(scaleX, scaleY);
    start.e += (scaleX - 1) * width / 2;
    start.f += (scaleY - 1) * height / 2;
    const transformOrigin = "50% 50%";
    effect.setKeyframes([
      { transform: start.toString(), transformOrigin, easing: from.easing },
      { transform: String(to.transform), transformOrigin },
    ]);
  }
}
