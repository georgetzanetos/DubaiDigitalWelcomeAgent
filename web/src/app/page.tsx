import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArrowLink, OutlineLink, Page, PageHeader } from "@/components/ui";
import { TODAY, getDoc, upcoming } from "@/lib/data";
import { dayOfMonth, eyebrowDate, longDate, relativeDue, weekdayShort } from "@/lib/dates";
import doorway from "../../public/images/doorway.jpg";

export default function TodayPage() {
  const [next, ...later] = upcoming(TODAY);
  const nextDoc = next && getDoc(next.docId);

  return (
    <Page>
      <PageHeader
        eyebrow={eyebrowDate(TODAY)}
        title="Your move this week"
        action={<OutlineLink href="/chat">Ask Dubai Welcome</OutlineLink>}
      />

      {next && (
        <section
          aria-labelledby="next-due"
          className="mt-8 grid overflow-hidden rounded-[16px] bg-deep-teal text-warm-white md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:mt-[50px]"
        >
          <div className="flex flex-col justify-center px-6 py-7 sm:px-[30px] lg:py-[34px]">
            <span className="self-start rounded-[6px] bg-honey px-[13px] py-[5px] text-[13px] font-semibold text-dark-teal">
              {relativeDue(TODAY, next.date)}
            </span>
            <h2 id="next-due" className="mt-6 max-w-[16ch] text-[30px] leading-[1.2] font-semibold sm:text-[36px] xl:text-[43px]">
              {next.action}
            </h2>
            <p className="mt-3 text-[17px] text-linen">{longDate(next.date)}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              {nextDoc && (
                <Link
                  href={`/vault?doc=${nextDoc.id}`}
                  className="inline-flex h-[46px] items-center gap-3 rounded-[8px] bg-warm-white px-[17px] text-[15px] font-semibold text-dark-teal hover:bg-white"
                >
                  {nextDoc.openLabel}
                  <ArrowRight size={16} strokeWidth={1.6} />
                </Link>
              )}
              <Link
                href={`/calendar?date=${next.date}`}
                className="inline-flex items-center gap-3 text-[14px] font-semibold text-warm-white underline-offset-4 hover:underline"
              >
                View on calendar
                <ArrowRight size={15} strokeWidth={1.6} />
              </Link>
            </div>
          </div>
          {/* Doorway: keep the opening and its palm shadow together (brand kit page 7). */}
          <div className="relative min-h-[220px] p-3 lg:min-h-[350px]">
            <div className="relative h-full min-h-[196px] overflow-hidden rounded-[12px]">
              <Image
                src={doorway}
                alt="An open doorway in a sunlit ochre wall, with the shadow of a palm frond above it"
                fill
                preload
                sizes="(min-width: 1024px) 470px, 100vw"
                className="object-cover object-[70%_center]"
              />
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="later" className="mt-12 lg:mt-[52px]">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
          <h2 id="later" className="text-[24px] font-semibold sm:text-[29px]">
            Later this week
          </h2>
          <ArrowLink href="/calendar" className="lg:mr-10">
            Full calendar
          </ArrowLink>
        </div>
        {later.length === 0 ? (
          <p className="py-6 text-[15px] text-muted">Nothing else is due this week.</p>
        ) : (
          <ul>
            {later.map((item) => (
              <li key={item.id} className="border-b border-line">
                <Link
                  href={`/calendar?date=${item.date}`}
                  className="group grid grid-cols-[64px_1fr] items-start gap-x-4 py-[18px] sm:grid-cols-[150px_1fr]"
                >
                  <span className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-[38px]">
                    <span className="eyebrow pt-[3px]">{weekdayShort(item.date)}</span>
                    <span className="text-[30px] leading-none font-semibold sm:text-[37px]">
                      {dayOfMonth(item.date)}
                    </span>
                  </span>
                  <span className="col-start-2 sm:pt-[3px]">
                    <span className="block text-[18px] font-semibold group-hover:underline sm:text-[20px]">
                      {item.action}
                    </span>
                    <span className="mt-1 block text-[14px] text-muted">
                      {item.category} · {item.status}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
}
