"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cards } from "@/data/work";

export const thumbnails = new Map(
  cards.flatMap(item => item.images.map(image => [image.src, image.thumb] as const)),
);

type Props = ImageProps & { src: string; ref?: React.Ref<HTMLImageElement> };

export function ProgressiveImage({ src, alt, className, ...props }: Props) {
  const [decoded, setDecoded] = useState("");
  const thumb = !props.ref && props.loading === "eager" && thumbnails.get(src);
  const loaded = decoded === src;
  const wrapped = !props.fill && !props.ref;
  const image = (
    <Image
      {...props}
      src={src}
      alt={alt}
      className={wrapped ? "relative block size-full rounded-[inherit] object-[inherit]" : className}
      style={{
        ...props.style,
        opacity: loaded ? 1 : 0,
        transition: "opacity 350ms ease-out",
      }}
      onLoad={() => setDecoded(src)}
      onError={() => setDecoded(src)}
    />
  );

  if (props.ref) return image;
  const fallback = thumb && !loaded && (
    <Image src={thumb} alt="" fill unoptimized loading="eager"
      className={className?.includes("object-contain") ? "object-contain" : "object-cover rounded-2xl"} />
  );
  if (wrapped) {
    return (
      <span className={`${loaded ? "" : "image-skeleton"} relative inline-block ${className ?? ""}`}>
        {fallback}
        {image}
      </span>
    );
  }

  return (
    <>
      {!loaded && <span aria-hidden className="image-skeleton absolute inset-0 rounded-[inherit]" />}
      {fallback}
      {image}
    </>
  );
}
