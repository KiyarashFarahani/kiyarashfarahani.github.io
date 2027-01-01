"use client";

import stripStyles from "./screenshot-strip.module.css";
import Smooothy from "smooothy";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ProgressiveImage as Image } from "./progressive-image";
import { ArrowLeft, ArrowRight, X, ZoomIn } from "lucide-react";
import { labels, type Work } from "@/data/work";
import { useLocale } from "@/lib/locale-context";
import styles from "./compguys.module.css";
import { IPhone } from "./iphone";
import { Artwork } from "./projects-page";

function ScreenshotStrip({ children, title, phone }: {
  phone: boolean;
  children: ReactNode;
  title: string;
}) {
  const { locale } = useLocale();
  const copy = labels[locale];
  const track = useRef<HTMLDivElement>(null);
  const slider = useRef<Smooothy | null>(null);
  const startX = useRef(0);
  const dragged = useRef(false);

  useEffect(() => {
    const element = track.current;
    if (!element || element.children.length < 2) return;
    const desktop = matchMedia("(min-width: 640px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const core = new Smooothy(element, {
      infinite: false,
      snap: true,
      setOffset: ({ wrapperWidth }) => wrapperWidth,
      lerpFactor: reduced.matches ? 1 : 0.16,
    });
    slider.current = core;
    // Both phone screenshots fit side by side on larger screens.
    function syncLayout() {
      if (phone && desktop.matches) {
        core.kill();
      } else {
        core.init();
        core.resize();
      }
    }
    syncLayout();
    desktop.addEventListener("change", syncLayout);
    // Smooothy translates slides rather than scrolling a native viewport.
    // Claim horizontal gestures even at the ends, before browser history does.
    let wheelTimer: number | undefined;
    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (phone && desktop.matches) return;
      const { itemWidth } = core.viewport;
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? itemWidth : 1;
      core.snap = false;
      core.target = Math.max(core.maxScroll, Math.min(0,
        core.target - event.deltaX * unit / itemWidth));
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        core.snap = true;
      }, 120);
    }
    element.addEventListener("wheel", onWheel, { capture: true, passive: false });
    const viewport = element.parentElement!;
    let previousEdges = "";
    let frame = 0;
    function tick() {
      // The final slide stops flush with the edge at a fractional index.
      if (core.snap && core.target === core.maxScroll) {
        core.snap = false;
        core.update();
        core.snap = true;
      } else {
        core.update();
      }
      const edges = (core.current < -0.01 ? "left" : "") +
        (core.current > core.maxScroll + 0.01 ? "right" : "");
      if (edges !== previousEdges) {
        viewport.dataset.edges = edges;
        previousEdges = edges;
      }
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) tick();
    });
    observer.observe(element);
    return () => {
      element.removeEventListener("wheel", onWheel, true);
      window.clearTimeout(wheelTimer);
      desktop.removeEventListener("change", syncLayout);
      observer.disconnect();
      cancelAnimationFrame(frame);
      core.destroy();
      slider.current = null;
    };
  }, [phone]);

  return (
    <section className="mt-16" aria-label={title}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="blur-heading text-4xl">{title}</h2>
        <div dir="ltr" className={phone ? "flex gap-2 sm:hidden" : "flex gap-2"}>
          <button className="rounded-full bg-white/10 p-3 hover:bg-white/20"
            aria-label={copy.previousSlide} onClick={() => slider.current?.goToPrev()}>
            <ArrowLeft />
          </button>
          <button className="rounded-full bg-white/10 p-3 hover:bg-white/20"
            aria-label={copy.nextSlide} onClick={() => slider.current?.goToNext()}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div dir="ltr" className={`${stripStyles.strip} relative overflow-hidden overscroll-x-contain ${phone ? "max-w-xs sm:max-w-xl" : ""}`}>
        <div ref={track}
          className="flex -mr-4 touch-pan-y select-none items-start cursor-grab active:cursor-grabbing"
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={(event) => {
            startX.current = event.clientX;
            dragged.current = false;
          }}
          onPointerMove={(event) => {
            if (event.buttons && Math.abs(event.clientX - startX.current) > 5)
              dragged.current = true;
          }}
          onClickCapture={(event) => {
            if (dragged.current && event.detail) event.stopPropagation();
          }}
          onFocus={(event) => {
            const slide = event.target.closest<HTMLElement>("[data-slide]");
            if (slide?.matches(":focus-visible"))
              slider.current?.goToIndex(Number(slide.dataset.slide) - 1);
          }}
        >
          {children}
        </div>
      </div>
    </section>
  );
}

export function Gallery({
  item,
  children,
}: {
  item: Work;
  children: ReactNode;
}) {
  const { locale } = useLocale();
  const copy = labels[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const expanded = useRef<HTMLImageElement>(null);
  const sources = useRef<(HTMLButtonElement | null)[]>([]);
  const closing = useRef(false);
  const [slide, setSlide] = useState<number | null>(null);
  const phone = item.layout === "mono" || item.layout === "weather";
  const multiple = item.images.length > 1;
  const figures = item.images.flatMap(({ src }, i) =>
    i && src.startsWith("/work/compguys/") ? [i] : [],
  );
  const screenshots = item.images.flatMap((_, i) =>
    i && !figures.includes(i) ? [i] : [],
  );

  function move(delta: number) {
    if (!closing.current && multiple)
      setSlide((i) =>
        i === null
          ? null
          : (i + delta + item.images.length) % item.images.length,
      );
  }

  function morph(index: number, reverse: boolean) {
    const source = sources.current[index];
    const target = expanded.current;
    const modal = dialog.current;
    if (
      !source ||
      !target ||
      !modal ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    const options: KeyframeAnimationOptions = {
      duration: reverse ? 260 : 400,
      direction: reverse ? "reverse" : "normal",
      easing: "cubic-bezier(.2,0,0,1)",
      fill: "both",
    };
    modal.animate(
      [
        { backgroundColor: "transparent" },
        { backgroundColor: "rgba(4,8,14,.94)" },
      ],
      options,
    );
    const start = {
      transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width},${from.height / to.height})`,
    };
    return target.animate([start, { transform: "none" }], options);
  }

  function open(event: React.MouseEvent<HTMLButtonElement>) {
    const index = Number(event.currentTarget.dataset.slide);
    flushSync(() => setSlide(index));
    dialog.current?.showModal();
    morph(index, false);
  }

  async function close() {
    if (slide === null || closing.current) return;
    closing.current = true;
    const modal = dialog.current;
    const animation = morph(slide, true);
    if (animation) await animation.finished.catch(() => {});
    modal?.close();
    modal?.getAnimations().forEach((a) => a.cancel());
    closing.current = false;
  }

  function trigger(i: number) {
    const image = item.images[i];
    return (
      <button
        key={i}
        ref={(node) => {
          sources.current[i] = node;
        }}
        aria-label={image.alt || item.title}
        aria-haspopup="dialog"
        className={`group relative block cursor-zoom-in rounded-2xl ${phone && !i ? "mx-auto w-fit" : "w-full"}`}
        data-slide={i}
        onClick={open}
      >
        {!i ? (
          <div
            data-project={item.slug}
            data-hero
            style={
              phone
                ? {
                    height: "clamp(320px, 52dvh, 480px)",
                    aspectRatio: "440 / 900",
                  }
                : undefined
            }
            className="relative"
            dir="ltr"
          >
            {item.layout === "mono" || item.layout === "weather" ? (
              <IPhone app={item.layout} index={0} src={image.src} />
            ) : (
              <Image
                src={image.src}
                alt={image.alt}
                width={1440}
                height={940}
                unoptimized
                loading="eager"
                className="block w-full h-auto rounded-2xl shadow-2xl"
              />
            )}
          </div>
        ) : figures.includes(i) ? (
          <Image
            unoptimized
            src={image.src}
            alt={image.alt}
            width={384}
            height={384}
            className={styles.figure}
          />
        ) : (
          <Image
            src={image.src}
            width={phone ? 700 : 1440}
            height={phone ? 1550 : 940}
            alt={image.alt}
            unoptimized
            className="block w-full h-auto rounded-xl"
          />
        )}
        <ZoomIn
          aria-hidden
          className="absolute bottom-3 right-3 bg-black/70 p-2 rounded-full opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
          size={40}
        />
      </button>
    );
  }

  return (
    <>
      <div
        className={`grid items-center mt-6 gap-8 lg:gap-12 ${phone ? "md:grid-cols-[2fr_3fr]" : "md:grid-cols-[1.25fr_1fr]"}`}
      >
        {item.layout === "othello" ? <Artwork item={item} hero /> : trigger(0)}
        {children}
      </div>
      {screenshots.length === 1 && (
        <section className="mt-16">
          <h2 className="blur-heading text-4xl mb-6">{copy.gallery}</h2>
          <div className={phone ? "max-w-xs" : "sm:w-1/2"}>{trigger(screenshots[0])}</div>
        </section>
      )}
      {screenshots.length > 1 && (
        <ScreenshotStrip title={copy.gallery} phone={phone}>
          {screenshots.map((i) => (
            <div key={i} className={phone ? "shrink-0 w-[82%] sm:w-1/2 pr-4" : "shrink-0 w-[84%] lg:w-[45%] pr-4"}>
              {trigger(i)}
            </div>
          ))}
        </ScreenshotStrip>
      )}
      {figures.length > 0 && (
        <section className="mt-16">
          <h2 className="blur-heading text-4xl mb-6">CompGuys</h2>
          <div className={styles.stage} dir="ltr">
            {figures.map((i) => trigger(i))}
          </div>
        </section>
      )}
      <dialog
        ref={dialog}
        onClose={() => setSlide(null)}
        onCancel={(e) => {
          e.preventDefault();
          void close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) void close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        dir="ltr"
        aria-label={copy.gallery + " · " + item.title}
        className="m-0 w-screen max-w-none h-dvh max-h-none overflow-hidden bg-[rgba(4,8,14,.94)] text-white backdrop:bg-transparent open:flex flex-col items-center justify-center gap-4"
      >
        {slide !== null && (
          <Image
            key={slide}
            ref={expanded}
            src={item.images[slide].src}
            alt={item.images[slide].alt}
            width={phone ? 700 : 1440}
            height={phone ? 1550 : 940}
            unoptimized
            loading="eager"
            className={`${figures.includes(slide) ? "w-[min(88vw,68dvh,520px)]" : "w-auto"} h-auto max-w-[92vw] max-h-[78dvh] rounded-xl ${item.slug === "nimnegah" ? "invert" : ""}`}
          />
        )}
        <div className="flex items-center justify-center gap-3">
          {multiple && (
            <>
              <button aria-label={copy.previousSlide} onClick={() => move(-1)}>
                <ArrowLeft />
              </button>
              <span aria-live="polite">
                {(slide ?? 0) + 1} / {item.images.length}
              </span>
              <button aria-label={copy.nextSlide} onClick={() => move(1)}>
                <ArrowRight />
              </button>
            </>
          )}
          <button aria-label={copy.close} onClick={close}>
            <X />
          </button>
        </div>
      </dialog>
    </>
  );
}
