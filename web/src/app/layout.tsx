import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Sans_Arabic } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { Intro } from "@/components/Intro";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: {
    default: "Dubai Welcome",
    template: "%s · Dubai Welcome",
  },
  description: "Photograph or upload a letter and Dubai Welcome tells you what it means, whether to act, and by when.",
  // The arch app icon (light tile), for browser tabs and home screens.
  icons: {
    icon: [
      { url: "/icons/icon-light-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-light-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/icons/apple-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0F2F2B",
};

// Before first paint: the theme (saved choice, else the device setting), whether the
// desktop sidebar was left folded, and whether the opening was already seen in this visit.
const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("dw-theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t;if(localStorage.getItem("dw-sidebar")==="collapsed")d.dataset.sidebar="collapsed"}catch(e){d.dataset.theme="light"}try{if(sessionStorage.getItem("dw-intro"))d.dataset.intro="done";else sessionStorage.setItem("dw-intro","1")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${manrope.variable} ${notoArabic.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Intro />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
