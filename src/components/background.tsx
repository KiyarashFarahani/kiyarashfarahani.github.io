"use client";

import Image from "next/image";
import styles from "./background.module.css";
import tide from "../../public/tide.webp";
import { ImagePreloader } from "./image-preloader";

export function Background() {
  return <div aria-hidden className={styles.tide}>
    <ImagePreloader />
    <div className={styles.texture} style={{ backgroundImage: `url(${tide.blurDataURL})` }}>
      <Image unoptimized loading="eager" width={tide.width} height={tide.height} src="/tide.webp" alt="" onLoad={event => { event.currentTarget.style.opacity = "1" }} />
    </div>
  </div>;
}
