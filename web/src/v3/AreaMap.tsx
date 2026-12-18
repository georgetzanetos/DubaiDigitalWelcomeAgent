"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { MapPin, X } from "lucide-react";
import type { Map as LeafletMap, Marker } from "leaflet";
import { Help } from "./Help";
import { AREAS, WORK, schoolsFor, type Brief } from "./homes/engine";
import { AREA_AT, SCHOOL_AREA_AT, WORK_AT, nearest, type LatLng, type PlaceKind } from "./homes/places";

type PinKind = "home" | "work" | "school" | PlaceKind;

interface Pin {
  kind: PinKind;
  at: LatLng;
  name: string;
  note: string;
  /** Who a school is for, as initials on the pin. */
  initials?: string;
}

interface Group {
  title: string;
  pins: Pin[];
}

const ICON: Record<Exclude<PinKind, "school">, string> = {
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  work: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5.5h6V8" fill="none" stroke="currentColor" stroke-width="2"/>',
  hospital: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  mall: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2"/>',
  airport:
    '<path d="M21 15v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5.5z"/>',
};

const esc = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

function pinHtml(pin: Pin) {
  const inner =
    pin.kind === "school"
      ? `<b>${esc(pin.initials ?? "")}</b>`
      : `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">${ICON[pin.kind]}</svg>`;
  return `<span class="v3-pin" data-kind="${pin.kind}">${inner}</span>`;
}

// Schools in the same neighbourhood share a position, so spread them round it.
function spread(at: LatLng, index: number, count: number): LatLng {
  if (count <= 1) return at;
  const angle = (2 * Math.PI * index) / count;
  return [at[0] + 0.004 * Math.sin(angle), at[1] + 0.0045 * Math.cos(angle)];
}

/** Everything the map shows for one area and the family's brief. */
function groupsFor(areaId: string, brief: Brief): Group[] {
  const area = AREAS.find((a) => a.id === areaId);
  const home = AREA_AT[areaId];
  if (!area || !home) return [];
  const groups: Group[] = [{ title: "Home area", pins: [{ kind: "home", at: home, name: area.name, note: "Homes in this area, roughly here" }] }];

  if (brief.work) {
    const mins = area.commute_min?.[brief.work];
    const label = WORK.find((w) => w.value === brief.work)?.label ?? "Work";
    groups.push({
      title: "Work",
      pins: [{ kind: "work", at: WORK_AT[brief.work], name: label, note: mins != null ? `About ${mins} min by car` : "Work" }],
    });
  }

  // The top schools for each child; one pin when both children fit the same school.
  const bySchool = new Map<string, { name: string; where: string; note: string; kids: string[] }>();
  for (const { child, matches } of schoolsFor(areaId, brief)) {
    for (const m of matches.slice(0, 3)) {
      const seen = bySchool.get(m.id);
      if (seen) seen.kids.push(child);
      else bySchool.set(m.id, { name: m.name, where: m.where, note: `${m.curriculum}, ${m.rating}, ${m.fee}`, kids: [child] });
    }
  }
  const schools = [...bySchool.values()].filter((s) => SCHOOL_AREA_AT[s.where]);
  const perPlace = new Map<string, number>();
  const pins: Pin[] = schools.map((s) => {
    const same = schools.filter((x) => x.where === s.where).length;
    const i = perPlace.get(s.where) ?? 0;
    perPlace.set(s.where, i + 1);
    return {
      kind: "school",
      at: spread(SCHOOL_AREA_AT[s.where], i, same),
      name: s.name,
      note: `For ${s.kids.join(" and ")}. ${s.note}`,
      initials: s.kids.map((k) => k.charAt(0).toUpperCase()).join(""),
    };
  });
  if (pins.length) groups.push({ title: "Schools that fit", pins });

  const place = (kind: PlaceKind, count: number, title: string) =>
    groups.push({ title, pins: nearest(home, kind, count).map((p) => ({ kind, at: p.at, name: p.name, note: title })) });
  place("hospital", 2, "Hospitals");
  place("mall", 2, "Shopping");
  place("airport", 1, "Airport");
  return groups;
}

/** A Map button that opens the area, its schools, work and nearby places on a map. */
export function MapButton({ areaId, brief, label = "Map" }: { areaId: string; brief: Brief; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  if (!AREA_AT[areaId]) return null;
  const name = AREAS.find((a) => a.id === areaId)?.name ?? "";

  return (
    <>
      <button
        type="button"
        className="v3-pill"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <MapPin size={14} aria-hidden />
        {label}
      </button>
      <dialog
        ref={dialog}
        className="v3-mapdialog"
        aria-label={`Map of ${name}`}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="v3-mapdialog-head">
          <h2 className="v3-h2">{name}</h2>
          <Help label="About this map">
            Pins show roughly where each area, school and place is, not exact addresses. Check the address before you go.
          </Help>
          <button type="button" className="v3-iconbtn v3-iconbtn-ink ml-auto" aria-label="Close the map" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden />
          </button>
        </div>
        {open && <AreaMap areaId={areaId} brief={brief} />}
      </dialog>
    </>
  );
}

function AreaMap({ areaId, brief }: { areaId: string; brief: Brief }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const [groups] = useState(() => groupsFor(areaId, brief));

  useEffect(() => {
    let gone = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (gone || !box.current) return;
      const m = L.map(box.current, { zoomControl: true, scrollWheelZoom: true });
      // OpenStreetMap's own tiles: free for light use like this demo, with credit.
      // A real service would use a tile provider with a key. Dark mode dims them in v3.css.
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(m);

      const pins = groups.flatMap((g) => g.pins);
      const home = pins.find((p) => p.kind === "home");
      const work = pins.find((p) => p.kind === "work");
      if (home && work) {
        L.polyline([home.at, work.at], { color: "#f4c36b", weight: 3, dashArray: "6 8", opacity: 0.9 })
          .bindTooltip(work.note, { sticky: true })
          .addTo(m);
      }
      markers.current = pins.map((p) =>
        L.marker(p.at, {
          icon: L.divIcon({ html: pinHtml(p), className: "v3-pin-wrap", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] }),
          title: p.name,
          keyboard: true,
          zIndexOffset: p.kind === "home" ? 1000 : 0,
        })
          .bindPopup(`<strong>${esc(p.name)}</strong><br>${esc(p.note)}`)
          .addTo(m),
      );
      m.fitBounds(L.latLngBounds(pins.map((p) => p.at)), { padding: [36, 36], maxZoom: 14 });
      map.current = m;
    })();
    return () => {
      gone = true;
      map.current?.remove();
      map.current = null;
    };
  }, [groups]);

  let n = 0;
  return (
    <div className="v3-mapbody">
      <div ref={box} className="v3-map" />
      <ul className="v3-maplegend">
        {groups.map((g) => (
          <li key={g.title}>
            <p className="v3-maplegend-title">{g.title}</p>
            <ul>
              {g.pins.map((p) => {
                const index = n++;
                return (
                  <li key={`${p.kind}-${p.name}`}>
                    <button
                      type="button"
                      onClick={() => {
                        const marker = markers.current[index];
                        if (!marker || !map.current) return;
                        map.current.panTo(marker.getLatLng());
                        marker.openPopup();
                      }}
                    >
                      <span dangerouslySetInnerHTML={{ __html: pinHtml(p) }} />
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        {p.kind !== "hospital" && p.kind !== "mall" && p.kind !== "airport" && (
                          <span className="block text-[13px] text-muted">{p.note}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
