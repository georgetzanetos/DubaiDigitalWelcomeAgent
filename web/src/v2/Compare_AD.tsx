import type { ReactNode } from "react";
import { Check, ChevronRight, CircleQuestionMark, X } from "lucide-react";
import { AREAS, BRIEF, cashUpFront, ratingAtLeast, type Area, type SchoolOption } from "./data_AD";
import { aed, thousands } from "./dates_AD";

type Fit = "yes" | "partly" | "no";

interface Point {
  fit: Fit;
  /** What misses the brief, in a few words, for the summary. */
  miss?: string;
}

function rentFit(area: Area): Point {
  const [low, high] = area.rent;
  if (high <= BRIEF.budget) return { fit: "yes" };
  if (low <= BRIEF.budget) return { fit: "partly", miss: `rents run up to ${aed(high)}, over your budget` };
  return { fit: "no", miss: "rents are over your budget" };
}

function commuteFit(area: Area): Point {
  const [low, high] = area.commute;
  if (high <= BRIEF.maxCommute) return { fit: "yes" };
  if (low <= BRIEF.maxCommute) return { fit: "partly", miss: `Tom's drive can take up to ${high} minutes` };
  return { fit: "no", miss: `Tom's drive is over ${BRIEF.maxCommute} minutes` };
}

function schoolFit(option: SchoolOption, cap: number, child: string): Point {
  const rated = ratingAtLeast(option.rating, BRIEF.minRating);
  const fee = option.fee <= cap;
  if (rated && fee) return { fit: "yes" };
  const misses = [
    !rated ? `${child}'s school is rated ${option.rating}` : "",
    !fee ? `${child}'s fees are over ${aed(cap)}` : "",
  ].filter(Boolean);
  return { fit: "no", miss: misses.join(" and ") };
}

function points(area: Area) {
  return [
    rentFit(area),
    commuteFit(area),
    schoolFit(area.lea, BRIEF.feeCap.lea, "Lea"),
    schoolFit(area.sam, BRIEF.feeCap.sam, "Sam"),
    area.garden ? { fit: "yes" as Fit } : { fit: "partly" as Fit, miss: "no private garden for Bo" },
  ];
}

function fitsAll(area: Area): boolean {
  return points(area).every((p) => p.fit === "yes");
}

function summary(area: Area): string {
  const misses = points(area).flatMap((p) => (p.miss ? [p.miss] : []));
  if (misses.length === 0) return "Meets every point of your brief.";
  const text = misses.join("; ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

function FitNote({ point }: { point: Point }) {
  if (point.fit === "yes") {
    return (
      <span className="v2-fit" data-fit="yes">
        <Check size={14} strokeWidth={2.6} aria-hidden />
        In your brief
      </span>
    );
  }
  return (
    <span className="v2-fit" data-fit="no">
      {point.fit === "partly" ? (
        <CircleQuestionMark size={14} strokeWidth={2.4} aria-hidden />
      ) : (
        <X size={14} strokeWidth={2.6} aria-hidden />
      )}
      {point.fit === "partly" ? "Partly in your brief" : "Outside your brief"}
    </span>
  );
}

function Row({ label, cells }: { label: string; cells: (area: Area) => ReactNode }) {
  return (
    <>
      <div className="v2-cmp-cell v2-cmp-label" role="rowheader">
        {label}
      </div>
      {AREAS.map((area) => (
        <div key={area.id} className="v2-cmp-cell" role="cell">
          <span className="v2-cmp-area">{area.name}</span>
          {cells(area)}
        </div>
      ))}
    </>
  );
}

export function Compare() {
  return (
    <div className="v2-compare">
      <section aria-labelledby="brief-title" className="v2-brief">
        <h2 id="brief-title" className="text-[13px] font-bold text-muted">
          Your brief, from the chat
        </h2>
        <p className="mt-1.5 max-w-[70ch] text-[17px] leading-relaxed">
          A {BRIEF.bedrooms}-bed {BRIEF.home} for up to <b>{aed(BRIEF.budget)} a year</b>. Tom within{" "}
          <b>{BRIEF.maxCommute} minutes</b> of DIFC. A {BRIEF.curriculum} school rated <b>{BRIEF.minRating}</b> or
          better for both children, with fees up to <b>{aed(BRIEF.feeCap.lea)}</b> for Lea and{" "}
          <b>{aed(BRIEF.feeCap.sam)}</b> for Sam. Room for Bo.
        </p>
      </section>

      <div className="v2-cmp mt-8" role="table" aria-label="Three areas against your brief">
        <div className="v2-cmp-head v2-cmp-label" role="columnheader" aria-hidden />
        {AREAS.map((area) => (
          <div key={area.id} className="v2-cmp-head" role="columnheader" data-fits={fitsAll(area) ? "" : undefined}>
            <h2 className="v2-h2">{area.name}</h2>
            <p className="mt-1 text-[14px] text-muted">{area.home}</p>
            {fitsAll(area) && (
              <p className="v2-cmp-fits">
                <Check size={15} strokeWidth={2.6} aria-hidden />
                Meets your whole brief
              </p>
            )}
          </div>
        ))}

        <Row
          label="Rent a year"
          cells={(area) => (
            <>
              <span className="v2-cmp-value">
                AED {thousands(area.rent[0])} to {thousands(area.rent[1])}
              </span>
              <FitNote point={rentFit(area)} />
            </>
          )}
        />
        <Row
          label="Tom to DIFC"
          cells={(area) => (
            <>
              <span className="v2-cmp-value">
                {area.commute[0]} to {area.commute[1]} min by car
              </span>
              <FitNote point={commuteFit(area)} />
            </>
          )}
        />
        <Row
          label="Lea's school"
          cells={(area) => (
            <>
              <span className="v2-cmp-value">
                {area.lea.rating}, {aed(area.lea.fee)}
              </span>
              <span className="block text-[13px] text-muted">
                {area.lea.stage}, {area.lea.minutes} min from home
              </span>
              <FitNote point={schoolFit(area.lea, BRIEF.feeCap.lea, "Lea")} />
            </>
          )}
        />
        <Row
          label="Sam's school"
          cells={(area) => (
            <>
              <span className="v2-cmp-value">
                {area.sam.rating}, {aed(area.sam.fee)}
              </span>
              <span className="block text-[13px] text-muted">
                {area.sam.stage}, {area.sam.minutes} min from home
              </span>
              <FitNote point={schoolFit(area.sam, BRIEF.feeCap.sam, "Sam")} />
            </>
          )}
        />
        <Row
          label="Bo"
          cells={(area) => (
            <>
              <span className="v2-cmp-value">{area.bo}</span>
              <FitNote point={area.garden ? { fit: "yes" } : { fit: "partly" }} />
            </>
          )}
        />
        <Row
          label="Cash before the keys"
          cells={(area) => {
            const cash = cashUpFront(area);
            return (
              <>
                <span className="v2-cmp-value v2-num">About {aed(cash.total)}</span>
                <details className="v2-cash">
                  <summary>
                    <ChevronRight size={14} strokeWidth={2.4} aria-hidden />
                    <span>How it adds up</span>
                  </summary>
                  <ul>
                    {cash.lines.map((line) => (
                      <li key={line.label}>
                        <span>
                          {line.label}
                          {line.check ? ", check" : ""}
                        </span>
                        <span className="v2-num">{thousands(line.amount)}</span>
                      </li>
                    ))}
                  </ul>
                  <p>From the top of the rent range, paid in {BRIEF.cheques} cheques.</p>
                </details>
              </>
            );
          }}
        />
        <Row
          label="In short"
          cells={(area) => (
            <span className="v2-cmp-sum" data-fits={fitsAll(area) ? "" : undefined}>
              {summary(area)}
            </span>
          )}
        />
      </div>

      <p className="mt-6 max-w-[70ch] text-[14px] text-muted">
        Demo figures, made up for this page: no real homes, schools or prices. Before you rely on a figure, check it. In
        Dubai, private schools are rated by KHDA inspections.
      </p>
    </div>
  );
}
