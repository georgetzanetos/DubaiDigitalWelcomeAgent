import type { SavedDoc } from "@/lib/data";

/**
 * The document as it was saved, drawn as a sheet of paper in both themes.
 * The line the date came from is marked like a highlighter.
 */
export function Paper({ doc, size = "full" }: { doc: SavedDoc; size?: "full" | "thumb" }) {
  const thumb = size === "thumb";
  return (
    <div className={`space-y-4 text-dark-teal ${thumb ? "text-[12px] leading-[1.5]" : "text-[17px] leading-[1.65]"}`}>
      {doc.body.map((block, i) => (
        <p key={i} lang={block.lang} className="whitespace-pre-line">
          {block.type === "highlight" ? (
            <mark className="box-decoration-clone rounded-[2px] bg-honey px-0.5 text-dark-teal">{block.text}</mark>
          ) : (
            block.text
          )}
        </p>
      ))}
    </div>
  );
}
