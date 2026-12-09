"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import icon from "../../public/icons/icon-light-512.png";

// Traced from icon-light-512.png (512 units wide), measured from the middle of the doorway:
// the doorway, and the outer edge of the arch around it.
const DOOR = "M-0.5 -196C-1.4 -195 -3.4 -192.7 -6 -190C-8.6 -187.3 -12.3 -183.3 -16 -180C-19.7 -176.7 -23.2 -173.7 -28 -170C-32.8 -166.3 -39 -162 -45 -158C-51 -154 -58 -150 -64 -146C-70 -142 -75.3 -138.3 -81 -134C-86.7 -129.7 -93.2 -124.7 -98 -120C-102.8 -115.3 -106.3 -111 -110 -106C-113.7 -101 -117.2 -95.7 -120 -90C-122.8 -84.3 -125.2 -79 -127 -72C-128.8 -65 -130.3 -52 -131 -48V196H130V-48C129.3 -52 127.8 -65 126 -72C124.2 -79 121.8 -84.3 119 -90C116.2 -95.7 112.7 -101 109 -106C105.3 -111 101.8 -115.3 97 -120C92.2 -124.7 85.7 -129.7 80 -134C74.3 -138.3 69 -142 63 -146C57 -150 50 -154 44 -158C38 -162 31.8 -166.3 27 -170C22.2 -173.7 18.7 -176.7 15 -180C11.3 -183.3 7.6 -187.3 5 -190C2.4 -192.7 0.4 -195 -0.5 -196Z";
const ARCH = "M-0.5 -255C-1.9 -253.5 -6.1 -249.2 -9 -246C-11.9 -242.8 -14.3 -239.7 -18 -236C-21.7 -232.3 -26 -228.3 -31 -224C-36 -219.7 -41.2 -215 -48 -210C-54.8 -205 -63.3 -199.7 -72 -194C-80.7 -188.3 -90.8 -182.3 -100 -176C-109.2 -169.7 -119 -163 -127 -156C-135 -149 -141.8 -141.7 -148 -134C-154.2 -126.3 -159.7 -118.3 -164 -110C-168.3 -101.7 -171.7 -92.7 -174 -84C-176.3 -75.3 -177.3 -65.7 -178 -58C-178.7 -50.3 -178 -41.3 -178 -38V196H177V-38C177 -41.3 177.7 -50.3 177 -58C176.3 -65.7 175.3 -75.3 173 -84C170.7 -92.7 167.3 -101.7 163 -110C158.7 -118.3 153.2 -126.3 147 -134C140.8 -141.7 134 -149 126 -156C118 -163 108.2 -169.7 99 -176C89.8 -182.3 79.7 -188.3 71 -194C62.3 -199.7 53.8 -205 47 -210C40.2 -215 35 -219.7 30 -224C25 -228.3 20.7 -232.3 17 -236C13.3 -239.7 10.9 -242.8 8 -246C5.1 -249.2 0.9 -253.5 -0.5 -255Z";

/**
 * NOT IN USE for now (kept for later). To turn it back on:
 * 1. render <Intro /> just before <AppShell> in src/app/layout.tsx;
 * 2. add this to the script in its <head>, so it plays once per visit:
 *    try{if(sessionStorage.getItem("dw-intro"))d.dataset.intro="done";else sessionStorage.setItem("dw-intro","1")}catch(e){}
 *
 * The opening: the app icon on dark teal, then the arch opens and you go through it
 * into the app. About two seconds, once per visit (see the script in layout.tsx).
 * The move through the arch waits until the page is ready, so it runs smoothly.
 * A tap skips it. With reduced motion it only fades. The timing is in globals.css.
 */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  const [skip, setSkip] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Already seen in this visit: hidden by CSS from the first paint; take it away.
    if (document.documentElement.dataset.intro === "done") {
      const t = window.setTimeout(() => setGone(true));
      return () => window.clearTimeout(t);
    }
    // Go once the icon is in and its picture is ready, after a short pause.
    const img = ref.current?.querySelector("img");
    const coming = img?.getAnimations?.()[0]?.finished.catch(() => undefined);
    const drawn = img?.decode?.().catch(() => undefined);
    let t = 0;
    let live = true;
    Promise.all([coming, drawn]).then(() => {
      if (live) t = window.setTimeout(() => setGo(true), 250);
    });
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    // In case the end of the fade is missed.
    if (!go) return;
    const t = window.setTimeout(() => setGone(true), 2500);
    return () => window.clearTimeout(t);
  }, [go]);

  if (gone) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-go={go || undefined}
      data-skip={skip || undefined}
      onPointerDown={() => setSkip(true)}
      onAnimationEnd={(e) => e.target === e.currentTarget && setGone(true)}
      className="intro"
    >
      {/* Dark teal everywhere but the doorway, with the arch drawn around it. Both grow
          from the middle of the doorway until the app fills the screen. */}
      <svg className="absolute inset-0 size-full">
        <svg x="50%" y="50%" overflow="visible">
          <g transform="translate(0 3.5) scale(0.25)">
            <g className="intro-camera">
              <path fillRule="evenodd" fill="#0f2f2b" d={`M-20000 -20000H20000V20000H-20000Z${DOOR}`} />
              <path fillRule="evenodd" fill="#163f39" d={`${ARCH}${DOOR}`} />
            </g>
          </g>
        </svg>
      </svg>
      <div className="intro-zoom">
        <div className="intro-plug" />
        <Image src={icon} alt="" width={128} height={128} sizes="128px" preload className="intro-icon" />
      </div>
      <p className="intro-name">Dubai Welcome</p>
    </div>
  );
}
