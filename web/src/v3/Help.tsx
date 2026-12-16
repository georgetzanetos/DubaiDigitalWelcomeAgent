"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * A small round "?" that explains what sits beside it, so pages carry no extra text.
 * With a mouse it opens on hover (a click keeps it open); on a phone a tap opens and
 * closes it. Keyboard focus opens it too, and Esc or a tap elsewhere closes it.
 */
export function Help({
  children,
  label = "What does this mean?",
  align = "start",
}: {
  children: ReactNode;
  label?: string;
  /** Which edge of the ? the explanation lines up with. */
  align?: "start" | "end";
}) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const open = hover || pinned || focused;

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setPinned(false);
      setFocused(false);
      setHover(false);
    };
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={root}
      className="v3-help"
      data-align={align}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHover(false)}
    >
      <button
        type="button"
        className="v3-help-btn"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setPinned((value) => !value)}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        ?
      </button>
      {open && (
        <span id={id} role="tooltip" className="v3-help-pop">
          {children}
        </span>
      )}
    </span>
  );
}
