import { RouteObserver } from "@/components/route-link";
import { Background } from "@/components/background";
import { Navigation } from "@/components/navigation";
import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import { LocaleProvider } from "@/lib/locale-context";
import "./globals.css";
import "./opening.css";
import "./route-motion.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: "normal",
  display: "swap",
});

const allo = localFont({
  src: "../../public/fonts/Allo/Allo.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

const vazirmatn = localFont({
  preload: false,
  src: "../../public/fonts/Vazirmatn/Vazirmatn.woff2",
  variable: "--font-fa",
  display: "swap",
  weight: "100 900",
});

const picopic = localFont({
  preload: false,
  src: "../../public/fonts/Picopic/Picopic-Variable.ttf",
  variable: "--font-fa-display",
  display: "swap",
  weight: "100 900",
});

const notoSansJP = localFont({
  preload: false,
  src: "../../public/fonts/NotoSansJP/NotoSansJP-Variable.woff2",
  variable: "--font-ja",
  display: "swap",
  weight: "100 900",
});

const delaGothicOne = localFont({
  preload: false,
  src: "../../public/fonts/DelaGothicOne/DelaGothicOne-Regular.woff2",
  variable: "--font-ja-display",
  display: "swap",
  weight: "400",
});

const localeScript = `(function(){try{var s;try{s=localStorage.getItem('velorah-locale')}catch(e){}var c=document.cookie.match(/(?:^|; )velorah-locale=(en|fa|ja)/);var l=c?c[1]:s;if(l!=='ja'&&l!=='fa'&&l!=='en'){try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;l=tz==='Asia/Tehran'?'fa':'en'}catch(e){l='en'}}document.documentElement.lang=l;document.documentElement.dir=l==='fa'?'rtl':'ltr'}catch(e){}})();
if (location.pathname === "/") {
  const root = document.documentElement;
  root.dataset.opening = "";
  if (root.lang !== "en") {
    root.dataset.waitForLocale = "";
    setTimeout(() => { delete root.dataset.waitForLocale; }, 1500);
  }
}`;

import data from "@/data/site.json";
export const metadata: Metadata = data.meta;

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${allo.variable} ${notoSansJP.variable} ${vazirmatn.variable} ${picopic.variable} ${delaGothicOne.variable} h-full antialiased`}
    >
      <head>
        <link rel="preload" href="/tide.webp" as="image" />
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <LocaleProvider>
          <Background />
          <RouteObserver />
          <Navigation />
          <main className="relative flex min-h-dvh flex-col overflow-x-clip">
            {children}
          </main>
        </LocaleProvider>
      </body>
    </html>
  );
}
