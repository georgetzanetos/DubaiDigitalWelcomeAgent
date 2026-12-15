"use client";

import { Fragment, useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { Languages, ShieldExclamationPoint, ShieldQuestionMark } from "lucide-react";
import { CHECKED } from "./data_AD";
import { long } from "./dates_AD";
import { check, defang, findLinks, segments, type Lang, type Part, type Verdict } from "./scam_AD";

const UI = {
  en: {
    signs: "What gives it away",
    steps: "What to do",
    message: "The message",
    other: "اقرأها بالعربية",
  },
  ar: {
    signs: "ما الذي يكشفها",
    steps: "ماذا تفعل",
    message: "الرسالة",
    other: "Read it in English",
  },
};

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((part, i) =>
        typeof part === "string" ? (
          <Fragment key={i}>{part}</Fragment>
        ) : (
          <bdi key={i} className="v2-code" dir="ltr">
            {part.code}
          </bdi>
        ),
      )}
    </>
  );
}

/** Dots inside addresses shown as [.], so nothing in the message can be opened. */
function Defanged({ text, offset, links }: { text: string; offset: number; links: { start: number; end: number }[] }) {
  let out = "";
  for (let i = 0; i < text.length; i += 1) {
    const at = offset + i;
    const inLink = links.some((l) => at >= l.start && at < l.end);
    out += inLink && text[i] === "." ? "[.]" : text[i];
  }
  return <>{out}</>;
}

function VerdictView({ text, verdict }: { text: string; verdict: Verdict }) {
  const [lang, setLang] = useState<Lang>(verdict.lang);
  const [active, setActive] = useState<string | null>(null);
  const t = UI[lang];
  const links = findLinks(text);
  const pieces = segments(text, verdict.signs);
  const isScam = verdict.level !== "none";
  const headingId = useId();
  // Where each piece starts in the message, for the defanged addresses.
  const lengths = pieces.map((piece) => (typeof piece === "string" ? piece : piece.text).length);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, n) => sum + n, 0));

  return (
    <section className="v2-verdict" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} aria-labelledby={headingId}>
      <h2 id={headingId} className="v2-verdict-head" data-level={verdict.level}>
        {isScam ? (
          <ShieldExclamationPoint size={28} strokeWidth={2} aria-hidden />
        ) : (
          <ShieldQuestionMark size={28} strokeWidth={2} aria-hidden className="text-muted" />
        )}
        {verdict.headline[lang]}
      </h2>
      {verdict.note && <p className="mt-2 max-w-[60ch] text-[15px]">{verdict.note[lang]}</p>}

      <h3 className="mt-6 text-[13px] font-bold text-muted">{t.message}</h3>
      <p className="v2-message mt-2" lang={verdict.lang} dir={verdict.lang === "ar" ? "rtl" : "ltr"}>
        {pieces.map((piece, i) => {
          const start = starts[i];
          if (typeof piece === "string") {
            return <Defanged key={i} text={piece} offset={start} links={links} />;
          }
          return (
            <Fragment key={i}>
              <span className="v2-q" data-active={active === piece.key ? "" : undefined}>
                <Defanged text={piece.text} offset={start} links={links} />
              </span>
              <span className="v2-qkey" data-active={active === piece.key ? "" : undefined} aria-hidden>
                {piece.key}
              </span>
            </Fragment>
          );
        })}
      </p>

      {verdict.signs.length > 0 && (
        <>
          <h3 className="mt-7 text-[13px] font-bold text-muted">{t.signs}</h3>
          <ul className="mt-2 grid gap-1">
            {verdict.signs.map((sign) => (
              <li key={sign.key}>
                <button
                  type="button"
                  className="v2-rline w-full text-start"
                  data-active={active === sign.key ? "" : undefined}
                  aria-pressed={active === sign.key}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(sign.key)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                  onFocus={() => setActive(sign.key)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(active === sign.key ? null : sign.key)}
                >
                  <span>
                    <Parts parts={sign.text[lang]} />
                  </span>
                  <span className="v2-key" data-active={active === sign.key ? "" : undefined} aria-hidden>
                    {sign.key}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="mt-7 text-[13px] font-bold text-muted">{t.steps}</h3>
      <ol className="v2-steps mt-2 grid gap-1">
        {verdict.steps[lang].map((step) => (
          <li key={step}>
            <p className="v2-rline">
              <span>{step}</span>
            </p>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className="v2-btn v2-btn-quiet mt-6"
        lang={lang === "ar" ? "en" : "ar"}
        onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      >
        <Languages size={16} aria-hidden />
        {t.other}
      </button>
    </section>
  );
}

export function ScamCheck() {
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [draft, setDraft] = useState("");
  const [checked, setChecked] = useState<{ text: string; n: number } | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);

  const fromList = CHECKED.find((m) => m.id === (chosen ?? hash));
  const text = checked?.text ?? fromList?.text ?? CHECKED[0].text;
  const verdict = check(text);
  const verdictKey = checked ? `typed-${checked.n}` : (fromList?.id ?? CHECKED[0].id);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    setChecked({ text: draft.trim(), n: (checked?.n ?? 0) + 1 });
  }

  return (
    <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <form onSubmit={submit} className="max-w-[720px]">
          <label htmlFor="scam-text" className="text-[15px] font-bold">
            Paste a message you are not sure about
          </label>
          <p id="scam-hint" className="mt-1 text-[14px] text-muted">
            The check runs in this browser, on the words alone. Nothing is sent anywhere.
          </p>
          <textarea
            id="scam-text"
            aria-describedby="scam-hint"
            className="v2-textarea mt-3"
            value={draft}
            dir="auto"
            onChange={(e) => setDraft(e.target.value)}
            placeholder="For example: Your parcel is waiting. Pay the customs fee at…"
          />
          <button type="submit" className="v2-btn v2-btn-primary mt-3" disabled={!draft.trim()}>
            Check it
          </button>
        </form>

        <div className="mt-10 max-w-[720px]" aria-live="polite">
          <VerdictView key={verdictKey} text={text} verdict={verdict} />
        </div>
      </div>

      <aside aria-labelledby="before-title" className="min-w-0">
        <h2 id="before-title" className="text-[13px] font-bold text-muted">
          Checked before
        </h2>
        <ul className="mt-2 border-t border-line">
          {CHECKED.map((m) => {
            const v = check(m.text);
            const current = !checked && (fromList?.id ?? CHECKED[0].id) === m.id;
            return (
              <li key={m.id} className="border-b border-line">
                <button
                  type="button"
                  className="v2-checked"
                  aria-current={current ? "true" : undefined}
                  onClick={() => {
                    setChecked(null);
                    setChosen(m.id);
                    history.replaceState(null, "", `#${m.id}`);
                  }}
                >
                  <span className="flex items-center gap-2 font-bold text-danger">
                    <ShieldExclamationPoint size={16} strokeWidth={2} aria-hidden />
                    {v.headline.en}
                  </span>
                  <span className="mt-1 line-clamp-2 text-[14px]" lang={m.lang} dir={m.lang === "ar" ? "rtl" : "ltr"}>
                    {defang(m.text)}
                  </span>
                  <span className="mt-1 block text-[12.5px] text-muted">
                    {m.from}, {long(m.received)} at {m.time}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[14px] text-muted">
          A check names the warning signs it finds. It never calls a message safe: when in doubt, ask the sender through
          their own app or website.
        </p>
      </aside>
    </div>
  );
}
