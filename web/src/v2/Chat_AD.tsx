import { Fragment } from "react";
import Link from "next/link";
import { ArrowUpRight, Image as ImageIcon, ShieldExclamationPoint } from "lucide-react";
import { CHAT, CHECKED, LETTER_BY_ID, STEP_BY_ID, type ChatBlock, type ChatMessage } from "./data_AD";
import { dayMonth, full, short } from "./dates_AD";
import { check, defang, type Part } from "./scam_AD";
import { Mark } from "./ui_AD";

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

function Block({ block, lang }: { block: ChatBlock; lang: "en" | "ar" }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;

    case "attachment":
      return (
        <p className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-[14px] text-muted">
          <ImageIcon size={15} aria-hidden />
          {block.text}
        </p>
      );

    case "reading": {
      const letter = LETTER_BY_ID[block.letter];
      return (
        <div className="v2-chatcard">
          <p className="font-bold">{letter.title}</p>
          <dl className="mt-2 grid gap-1.5 text-[14.5px]">
            <div>
              <dt className="inline font-semibold">What it is: </dt>
              <dd className="inline">{letter.reading.what.text}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">By when: </dt>
              <dd className="inline">{letter.reading.by.text}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Do next: </dt>
              <dd className="inline">{letter.reading.steps.map((s) => s.text).join(" ")}</dd>
            </div>
          </dl>
          <Link href={`/v2/letters/${letter.id}`} className="v2-link mt-2.5 inline-flex items-center gap-1 text-[13.5px] font-semibold">
            The full reading, beside the letter
            <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>
      );
    }

    case "saved":
      return (
        <div className="v2-chatcard">
          <p className="font-bold">Saved to your plan</p>
          <ul className="mt-2 grid gap-1 text-[14px]">
            {block.steps.map((id) => {
              const step = STEP_BY_ID[id];
              return (
                <li key={id} className="grid grid-cols-[12px_minmax(0,1fr)] items-baseline gap-x-2.5">
                  <Mark kind={step.kind} />
                  <span>
                    <span className="font-semibold">{step.short}</span>{" "}
                    <span className="whitespace-nowrap text-muted">
                      {step.end ? `${dayMonth(step.date)} to ${dayMonth(step.end)}` : short(step.date)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <Link href="/v2/plan" className="v2-link mt-2.5 inline-flex items-center gap-1 text-[13.5px] font-semibold">
            The move plan
            <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>
      );

    case "check": {
      const message = CHECKED.find((m) => m.id === block.message)!;
      return (
        <blockquote className="v2-forward" lang={message.lang} dir={message.lang === "ar" ? "rtl" : "ltr"}>
          {defang(message.text)}
        </blockquote>
      );
    }

    case "verdict": {
      const message = CHECKED.find((m) => m.id === block.message)!;
      const verdict = check(message.text);
      return (
        <div className="v2-chatcard" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
          <p className="flex items-center gap-2 text-[17px] font-extrabold text-danger">
            <ShieldExclamationPoint size={20} aria-hidden />
            {verdict.headline[lang]}
          </p>
          <ul className="mt-2 grid list-disc gap-1 ps-5 text-[14.5px]">
            {verdict.signs.map((sign) => (
              <li key={sign.key}>
                <Parts parts={sign.text[lang]} />
              </li>
            ))}
          </ul>
          <ol className="mt-3 grid list-decimal gap-1 ps-5 text-[14.5px] font-semibold">
            {verdict.steps[lang].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <Link
            href={`/v2/scam-check#${message.id}`}
            lang="en"
            dir="ltr"
            className="v2-link mt-2.5 inline-flex items-center gap-1 text-[13.5px] font-semibold"
          >
            The check, with each sign marked
            <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>
      );
    }
  }
}

function Message({ message }: { message: ChatMessage }) {
  const lang = message.lang ?? "en";
  return (
    <li className="v2-msg" data-from={message.from}>
      <time className="v2-msg-time" dateTime={`${message.day}T${message.time}`}>
        {message.time}
      </time>
      <div className="v2-msg-body">
        <p className="v2-msg-who">{message.from === "agent" ? "Dubai Welcome" : "Nadia"}</p>
        <div className="grid gap-2" lang={lang} dir={lang === "ar" ? "rtl" : undefined}>
          {message.blocks.map((block, i) => (
            <Block key={i} block={block} lang={lang} />
          ))}
        </div>
      </div>
    </li>
  );
}

/** The WhatsApp conversation, kept as the family's record. */
export function Chat() {
  const days = [...new Set(CHAT.map((m) => m.day))];
  return (
    <div className="max-w-[820px]">
      {days.map((day) => (
        <section key={day} aria-label={full(day)}>
          <h2 className="v2-day-sep">{full(day)}</h2>
          <ol>
            {CHAT.filter((m) => m.day === day).map((m) => (
              <Message key={m.id} message={m} />
            ))}
          </ol>
        </section>
      ))}
      <p className="mt-8 text-[14px] text-muted">
        This is the record of your WhatsApp chat with Dubai Welcome. To ask something new, write there.
      </p>
    </div>
  );
}
