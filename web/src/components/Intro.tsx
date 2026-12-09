"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import icon from "../../public/icons/icon-light-512.png";

// The doorway of the arch in the app icon, traced from icon-light-512.png
// (512 units wide), measured from the middle of the opening.
const DOOR = "M-0.5 -196C-1.4 -195 -3.4 -192.7 -6 -190C-8.6 -187.3 -12.3 -183.3 -16 -180C-19.7 -176.7 -23.2 -173.7 -28 -170C-32.8 -166.3 -39 -162 -45 -158C-51 -154 -58 -150 -64 -146C-70 -142 -75.3 -138.3 -81 -134C-86.7 -129.7 -93.2 -124.7 -98 -120C-102.8 -115.3 -106.3 -111 -110 -106C-113.7 -101 -117.2 -95.7 -120 -90C-122.8 -84.3 -125.2 -79 -127 -72C-128.8 -65 -130.3 -52 -131 -48V196H130V-48C129.3 -52 127.8 -65 126 -72C124.2 -79 121.8 -84.3 119 -90C116.2 -95.7 112.7 -101 109 -106C105.3 -111 101.8 -115.3 97 -120C92.2 -124.7 85.7 -129.7 80 -134C74.3 -138.3 69 -142 63 -146C57 -150 50 -154 44 -158C38 -162 31.8 -166.3 27 -170C22.2 -173.7 18.7 -176.7 15 -180C11.3 -183.3 7.6 -187.3 5 -190C2.4 -192.7 0.4 -195 -0.5 -196Z";

/**
 * The opening: the app icon on dark teal, then the arch opens and you go through it
 * into the app. About two seconds, once per visit (see the script in layout.tsx).
 * A tap skips it. With reduced motion it only fades. The timing is in globals.css.
 */
export function Intro() {
  const [gone, setGone] = useState(false);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    // Already seen in this visit: hidden by CSS from the first paint; take it away.
    // Otherwise a fallback, in case the end of the animation was missed.
    const seen = document.documentElement.dataset.intro === "done";
    const t = window.setTimeout(() => setGone(true), seen ? 0 : 3000);
    return () => window.clearTimeout(t);
  }, []);

  if (gone) return null;
  return (
    <div
      aria-hidden="true"
      data-skip={skip || undefined}
      onPointerDown={() => setSkip(true)}
      onAnimationEnd={(e) => e.target === e.currentTarget && setGone(true)}
      className="intro"
    >
      {/* Dark teal everywhere except the doorway, which grows until the app fills the screen. */}
      <svg className="absolute inset-0 size-full">
        <svg x="50%" y="50%" overflow="visible">
          <g transform="translate(0 3.5) scale(0.25)">
            <path className="intro-door" fillRule="evenodd" fill="#0f2f2b" d={`M-20000 -20000H20000V20000H-20000Z${DOOR}`} />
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
