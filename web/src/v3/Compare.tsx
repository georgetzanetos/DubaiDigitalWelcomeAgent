"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ChevronRight, MessageCircle, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Help } from "./Help";
import { MapButton } from "./AreaMap";
import {
  AREAS,
  CURRICULA,
  RATINGS,
  SIZES,
  VERDICT_LABEL,
  WORK,
  plan,
  rentCheck,
  sizeKey,
  sizeLabel,
  type Brief,
  type Child,
  type HomeType,
  type Money,
  type Option,
  type RentResult,
  type SizeKey,
} from "./homes/engine";
import { aed, short, thousands } from "./dates";
import { addRentCheck, removeRentCheck, setBrief, useBrief, useV3State, type RentCheck } from "./store";

const HOME_LABEL: Record<HomeType, string> = { any: "Flat or villa", apartment: "Flat", villa: "Villa or townhouse" };

/** The brief as short tags. */
export function briefTags(brief: Brief): string[] {
  const work = WORK.find((w) => w.value === brief.work);
  return [
    `${brief.bedrooms}-bed ${brief.home === "villa" ? "villa" : brief.home === "apartment" ? "flat" : "home"}`,
    `Up to ${aed(brief.budget)} a year`,
    ...(work ? [`${brief.maxCommute} min to ${work.label.split(",")[0]}`] : []),
    ...brief.children.map(
      (c) =>
        `${c.name || "Child"}: ${c.curriculum === "any" ? "any school" : c.curriculum}${c.minRating ? `, ${c.minRating}+` : ""}${
          c.maxFee ? `, up to ${aed(c.maxFee)}` : ""
        }`,
    ),
    ...(brief.pets ? ["Pets"] : []),
    ...(brief.metro ? ["Near the metro"] : []),
    ...(brief.furnished ? ["Furnished"] : []),
  ];
}

const range = (m: Money) => (m.min === m.max ? aed(m.min) : `${aed(m.min)} to ${thousands(m.max)}`);

function MoneyCell({ money, label }: { money: Money; label: string }) {
  return (
    <>
      <span className="v3-cmp-value v3-num">{range(money)}</span>
      <details className="v3-cash">
        <summary>
          <ChevronRight size={14} strokeWidth={2.4} aria-hidden />
          <span>{label}</span>
        </summary>
        <ul>
          {money.items.map((line) => (
            <li key={line.label}>
              <span>
                {line.label}
                {line.check ? ", check" : ""}
              </span>
              <span className="v3-num whitespace-nowrap">
                {line.amount != null
                  ? thousands(line.amount)
                  : line.min
                    ? `${thousands(line.min)} to ${thousands(line.max ?? line.min)}`
                    : `up to ${thousands(line.max ?? 0)}`}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}

function Row({ label, options, cells }: { label: string; options: Option[]; cells: (o: Option) => ReactNode }) {
  return (
    <>
      <div className="v3-cmp-cell v3-cmp-label" role="rowheader">
        {label}
      </div>
      {options.map((o) => (
        <div key={o.id} className="v3-cmp-cell" role="cell">
          <span className="v3-cmp-area">{o.name}</span>
          {cells(o)}
        </div>
      ))}
    </>
  );
}

/** The areas that fit the brief best, side by side. */
export function Compare() {
  const brief = useBrief();
  const { brief: own } = useV3State();
  const [editing, setEditing] = useState(false);
  const result = plan(brief);
  const options = result.options;

  return (
    <div className="v3-compare">
      <section aria-labelledby="brief-title">
        <h2 id="brief-title" className="sr-only">
          What you asked for
        </h2>
        {editing ? (
          <BriefForm
            brief={brief}
            onSave={(next) => {
              setBrief(next);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <ul className="v3-brief-chips">
              {briefTags(brief).map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <button type="button" className="v3-pill" onClick={() => setEditing(true)}>
              <Pencil size={14} aria-hidden />
              Change
            </button>
            {own && (
              <button type="button" className="v3-pill" onClick={() => setBrief(null)}>
                <RotateCcw size={14} aria-hidden />
                Reset
              </button>
            )}
          </div>
        )}
      </section>

      <div className="mt-10 mb-4 flex items-center gap-3">
        <h2 className="v3-h2">
          {options.length ? `Best ${options.length} of ${result.considered} areas` : "No area fits all of this yet"}
        </h2>
        <Help label="How the areas are picked">
          Each area is scored on rent, the drive to work, schools that fit each child, and pets. Rents are typical
          ranges from market reports, not listings. School ratings are KHDA&apos;s, fees are for 2026-27: confirm both
          with each school.
        </Help>
      </div>

      {options.length === 0 ? (
        <p className="text-muted">Try a higher budget, fewer bedrooms or a longer drive.</p>
      ) : (
        <div
          className="v3-cmp"
          role="table"
          aria-label="Areas that fit your brief"
          style={{ ["--cols" as string]: options.length }}
        >
          <div className="v3-cmp-head v3-cmp-label" role="columnheader" aria-hidden />
          {options.map((o, i) => (
            <div key={o.id} className="v3-cmp-head" role="columnheader">
              <h3 className="v3-h2">{o.name}</h3>
              {i === 0 && <p className="v3-cmp-fits">Best fit</p>}
              <div className="mt-2">
                <MapButton areaId={o.id} brief={brief} />
              </div>
            </div>
          ))}

          {/* Phones hide the area heads, and their Map buttons, so they get a row of their own. */}
          <div className="v3-cmp-cell v3-cmp-label v3-cmp-narrow" role="rowheader">
            On a map
          </div>
          {options.map((o) => (
            <div key={o.id} className="v3-cmp-cell v3-cmp-narrow" role="cell">
              <div className="flex items-center justify-between gap-3">
                <span className="v3-cmp-value">{o.name}</span>
                <MapButton areaId={o.id} brief={brief} />
              </div>
            </div>
          ))}

          <Row
            label="Rent a year"
            options={options}
            cells={(o) => (
              <>
                <span className="v3-cmp-value v3-num">{aed(o.rent)}</span>
                <span className="block text-[13px] text-muted">
                  {sizeLabel(o.range.size)}, usually {thousands(o.range.min)}
                  {o.range.max && o.range.max !== o.range.min ? ` to ${thousands(o.range.max)}` : ""}
                </span>
              </>
            )}
          />
          {brief.work && (
            <Row
              label="Drive to work"
              options={options}
              cells={(o) => <span className="v3-cmp-value">{o.commute != null ? `About ${o.commute} min` : "Not on file"}</span>}
            />
          )}
          {brief.children.map((child, ci) => (
            <Row
              key={ci}
              label={`${child.name || "Child"}'s school`}
              options={options}
              cells={(o) => {
                const s = o.schools[ci];
                const top = s?.matches[0];
                if (!top) return <span className="v3-fit" data-fit="no">None on file fits</span>;
                return (
                  <>
                    <span className="v3-cmp-value">{top.name}</span>
                    <span className="block text-[13px] text-muted">
                      {top.rating}, {top.fee}
                      {top.check ? ", check" : ""}
                    </span>
                    {top.ageNote && <span className="block text-[13px] text-muted">{top.ageNote}</span>}
                    {s.count > 1 && (
                      <details className="v3-cash">
                        <summary>
                          <ChevronRight size={14} strokeWidth={2.4} aria-hidden />
                          <span>{s.count - 1} more fit</span>
                        </summary>
                        <ul>
                          {s.matches.slice(1).map((m) => (
                            <li key={m.id}>
                              <span>{m.name}</span>
                              <span className="whitespace-nowrap">{m.rating}</span>
                            </li>
                          ))}
                        </ul>
                        {s.count > s.matches.length && <p>And {s.count - s.matches.length} more on file.</p>}
                      </details>
                    )}
                  </>
                );
              }}
            />
          ))}
          <Row label="Cash before the keys" options={options} cells={(o) => <MoneyCell money={o.upfront} label="How it adds up" />} />
          <Row label="Each year" options={options} cells={(o) => <MoneyCell money={o.yearly} label="How it adds up" />} />
          <Row
            label="Watch out"
            options={options}
            cells={(o) =>
              o.warnings.length ? (
                <span className="v3-cmp-sum">{o.warnings.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(". ")}.</span>
              ) : (
                <span className="text-muted">Nothing to flag</span>
              )
            }
          />
        </div>
      )}

      <RentSection brief={brief} />
    </div>
  );
}

/* ------------------------------------------------------------ The brief */

function BriefForm({ brief, onSave, onCancel }: { brief: Brief; onSave: (b: Brief) => void; onCancel: () => void }) {
  const [b, setB] = useState<Brief>(() => ({ ...brief, children: brief.children.map((c) => ({ ...c })) }));
  const set = <K extends keyof Brief>(key: K, value: Brief[K]) => setB((x) => ({ ...x, [key]: value }));
  const setChild = (i: number, change: Partial<Child>) =>
    setB((x) => ({ ...x, children: x.children.map((c, j) => (j === i ? { ...c, ...change } : c)) }));
  const num = (v: string) => (v === "" ? null : Number(v));

  return (
    <form
      className="v3-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(b);
      }}
    >
      <div className="v3-form-grid">
        <label>
          Rent budget, AED a year
          <input type="number" step={5000} min={0} value={b.budget} onChange={(e) => set("budget", Number(e.target.value) || 0)} />
        </label>
        <label>
          Home
          <select value={b.home} onChange={(e) => set("home", e.target.value as HomeType)}>
            {(Object.keys(HOME_LABEL) as HomeType[]).map((h) => (
              <option key={h} value={h}>
                {HOME_LABEL[h]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Bedrooms
          <select value={b.bedrooms} onChange={(e) => set("bedrooms", Number(e.target.value))}>
            {[0, 1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n === 0 ? "Studio" : n === 4 ? "4 or more" : n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Work
          <select value={b.work} onChange={(e) => set("work", e.target.value as Brief["work"])}>
            <option value="">Not set</option>
            {WORK.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Longest drive, minutes
          <input type="number" step={5} min={5} value={b.maxCommute} onChange={(e) => set("maxCommute", Number(e.target.value) || 40)} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {(
          [
            ["pets", "Pets"],
            ["metro", "Near the metro"],
            ["furnished", "Furnished"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="v3-check">
            <input type="checkbox" checked={b[key]} onChange={(e) => set(key, e.target.checked)} />
            {label}
          </label>
        ))}
      </div>

      {b.children.map((c, i) => (
        <fieldset key={i} className="v3-form-child">
          <legend className="sr-only">Child {i + 1}</legend>
          <div className="v3-form-grid">
            <label>
              Child
              <input value={c.name} onChange={(e) => setChild(i, { name: e.target.value })} />
            </label>
            <label>
              Age
              <input type="number" min={0} max={18} value={c.age ?? ""} onChange={(e) => setChild(i, { age: num(e.target.value) })} />
            </label>
            <label>
              Curriculum
              <select value={c.curriculum} onChange={(e) => setChild(i, { curriculum: e.target.value })}>
                {CURRICULA.map((x) => (
                  <option key={x} value={x}>
                    {x === "any" ? "Any" : x}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Rated at least
              <select value={c.minRating ?? ""} onChange={(e) => setChild(i, { minRating: e.target.value || null })}>
                <option value="">Any</option>
                {RATINGS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fees up to, AED
              <input type="number" step={1000} min={0} value={c.maxFee ?? ""} onChange={(e) => setChild(i, { maxFee: num(e.target.value) })} />
            </label>
          </div>
          <button
            type="button"
            className="v3-iconbtn v3-iconbtn-ink shrink-0"
            aria-label={`Remove ${c.name || "this child"}`}
            onClick={() => setB((x) => ({ ...x, children: x.children.filter((_, j) => j !== i) }))}
          >
            <X size={16} aria-hidden />
          </button>
        </fieldset>
      ))}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="submit" className="v3-btn v3-btn-primary">
          Show my areas
        </button>
        <button
          type="button"
          className="v3-btn v3-btn-quiet"
          onClick={() =>
            setB((x) => ({ ...x, children: [...x.children, { name: "", age: null, curriculum: "any", minRating: null, maxFee: null }] }))
          }
        >
          <Plus size={16} aria-hidden />
          Add a child
        </button>
        <button type="button" className="v3-btn v3-btn-quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------- Is this rent fair */

/** A rent check's answer, here and in the chat. */
export function RentVerdict({ result }: { result: RentResult }) {
  return (
    <div className="v3-chatcard">
      <p className="v3-verdict" data-verdict={result.verdict}>
        {VERDICT_LABEL[result.verdict]}
      </p>
      <p className="mt-1 text-[15px]">
        {aed(result.rent)} for a {sizeLabel(result.size).toLowerCase()} in {result.area}
        {!result.range
          ? "."
          : result.range.min === result.range.max
            ? `. Usually about ${aed(result.range.min)}.`
            : `. Usually ${aed(result.range.min)} to ${thousands(result.range.max)}.`}
      </p>
      {result.note && <p className="mt-1 text-[14px] text-muted">{result.note}</p>}
    </div>
  );
}

function RentSection({ brief }: { brief: Brief }) {
  const { rentChecks } = useV3State();
  const sorted = [...AREAS].sort((a, b) => a.name.localeCompare(b.name));
  const [area, setArea] = useState(sorted[0].id);
  const [size, setSize] = useState<SizeKey>(sizeKey(brief.home, brief.bedrooms));
  const [rent, setRent] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const amount = Number(rent);
    if (!amount) return;
    addRentCheck(rentCheck(area, size, amount), "page");
  }

  return (
    <section aria-labelledby="rent-title" className="mt-14">
      <div className="mb-4 flex items-center gap-3">
        <h2 id="rent-title" className="v3-h2">
          Is this rent fair?
        </h2>
        <Help label="About the rent check">
          Compares a rent with the usual range for the area and size, from 2026 market reports. You can also ask in the
          chat, for example: is 150k fair for a 3-bed villa in Mirdif?
        </Help>
      </div>
      <form onSubmit={submit} className="v3-form-grid v3-rentform">
        <label>
          Area
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            {sorted.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Size
          <select value={size} onChange={(e) => setSize(e.target.value as SizeKey)}>
            {SIZES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rent asked, AED a year
          <input type="number" step={1000} min={0} value={rent} onChange={(e) => setRent(e.target.value)} />
        </label>
        <button type="submit" className="v3-btn v3-btn-primary self-end" disabled={!Number(rent)}>
          Check
        </button>
      </form>

      {rentChecks.length > 0 && (
        <ul className="mt-6 grid gap-3" aria-live="polite">
          {rentChecks.map((r) => (
            <SavedRent key={r.id} check={r} brief={brief} />
          ))}
        </ul>
      )}
    </section>
  );
}

function SavedRent({ check, brief }: { check: RentCheck; brief: Brief }) {
  const areaId = AREAS.find((a) => a.name === check.area)?.id;
  return (
    <li className="relative max-w-[640px]">
      <RentVerdict result={check} />
      <p className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-muted">
        {short(check.day)}
        {check.channel !== "page" && (
          <>
            <span aria-hidden>·</span>
            {check.channel === "whatsapp" && <MessageCircle size={12} aria-hidden />}
            {check.channel === "whatsapp" ? "From WhatsApp" : "From the chat"}
          </>
        )}
      </p>
      {areaId && (
        <div className="mt-2">
          <MapButton areaId={areaId} brief={brief} label="Map of the area" />
        </div>
      )}
      <button
        type="button"
        className="v3-iconbtn v3-iconbtn-ink absolute top-1 right-1"
        aria-label="Remove this check"
        onClick={() => removeRentCheck(check.id)}
      >
        <Trash2 size={15} aria-hidden />
      </button>
    </li>
  );
}
