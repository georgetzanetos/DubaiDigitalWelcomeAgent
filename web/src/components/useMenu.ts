import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A small pop-up menu: opens from a button, focuses its first item, moves with
 * the arrow keys, and closes on Escape, Tab or a click outside.
 */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      // The menu may be drawn elsewhere on the page (see ChatActions), so check it too.
      if (!wrapRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = useCallback((refocus = false) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.stopPropagation(); // close this menu, not the drawer around it
      close(true);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === "Tab") {
      // A menu drawn elsewhere on the page hands focus back to its button.
      const detached = !wrapRef.current?.contains(menuRef.current);
      if (detached) e.preventDefault();
      close(detached);
    }
  };

  return {
    open,
    toggle: () => setOpen((o) => !o),
    close,
    wrapRef,
    buttonRef,
    menuProps: { ref: menuRef, role: "menu" as const, onKeyDown },
  };
}
