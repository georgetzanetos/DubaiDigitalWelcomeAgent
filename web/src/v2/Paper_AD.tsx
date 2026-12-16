import type { Letter, PaperBlock, Segment } from "./data_AD";

function Segments({ segments, active }: { segments: Segment[]; active: string | null }) {
  return (
    <>
      {segments.map((seg, i) =>
        typeof seg === "string" ? (
          <span key={i}>{seg}</span>
        ) : (
          <span key={i}>
            <span className="v2-q" data-key={seg.key} data-active={active === seg.key ? "" : undefined}>
              {seg.text}
            </span>
            <span className="v2-qkey" data-active={active === seg.key ? "" : undefined} aria-hidden>
              {seg.key}
            </span>
          </span>
        ),
      )}
    </>
  );
}

function Block({ block, active }: { block: PaperBlock; active: string | null }) {
  switch (block.kind) {
    case "letterhead":
      return (
        <div className="v2-paper-head">
          <b>{block.segments[0] as string}</b>
          {block.segments.slice(1).map((line, i) => (
            <span key={i} className="block">
              {line as string}
            </span>
          ))}
        </div>
      );
    case "date":
      return (
        <p className="text-[#4d6059]">
          <Segments segments={block.segments} active={active} />
        </p>
      );
    case "subject":
      return (
        <p className="v2-paper-subject">
          <Segments segments={block.segments} active={active} />
        </p>
      );
    case "item":
      return (
        <p className="v2-paper-item">
          <span>{block.n}.</span>
          <span>
            <Segments segments={block.segments} active={active} />
          </span>
        </p>
      );
    case "sign":
      return (
        <p className="v2-paper-sign">
          <Segments segments={block.segments} active={active} />
        </p>
      );
    default:
      return (
        <p>
          <Segments segments={block.segments} active={active} />
        </p>
      );
  }
}

/** The letter as it arrived, always on paper white. Keyed lines can light up. */
export function Paper({ letter, active = null, className = "" }: { letter: Letter; active?: string | null; className?: string }) {
  return (
    <div className={`v2-paper ${className}`} lang="en">
      {letter.paper.map((block, i) => (
        <Block key={i} block={block} active={active} />
      ))}
    </div>
  );
}

/** Every quoted piece of the letter under one key, in reading order. */
export function quoteFor(letter: Letter, key: string): string {
  return letter.paper
    .flatMap((b) => b.segments)
    .filter((s): s is { key: string; text: string } => typeof s !== "string" && s.key === key)
    .map((s) => s.text)
    .join(" … ");
}
