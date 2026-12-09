"use client";

import { Initial } from "@/components/Sidebar";
import { ArrowLink, Page, PageHeader } from "@/components/ui";
import { RESIDENT } from "@/lib/data";

export function ProfileView() {
  return (
    <Page>
      <PageHeader title="Personal info" subtitle="What you’ve told Dubai Welcome about your move." />

      <section aria-labelledby="you" className="mt-8 max-w-[720px] lg:mt-[42px]">
        <div className="flex items-center gap-5 rounded-[16px] border border-line bg-surface px-6 py-6">
          <Initial size={64} />
          <div>
            <h2 id="you" className="text-[24px] leading-tight font-semibold">
              {RESIDENT.name}
            </h2>
            <p className="mt-1 text-[15px] text-muted">{RESIDENT.status}</p>
          </div>
        </div>

        <h3 className="mt-10 text-[22px] font-semibold">Your situation</h3>
        <dl className="mt-4 border-t border-line">
          {RESIDENT.situation.map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[130px_1fr] gap-4 border-b border-line py-4 sm:grid-cols-[180px_1fr]">
              <dt className="text-[15px] text-muted">{label}</dt>
              <dd className="text-[16px] font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-[60ch] text-[14px] text-muted">
          Dubai Welcome fills this in from what you tell it, and uses it to put your next steps in order. If something
          has changed, tell it in chat.
        </p>
        <ArrowLink href="/" className="mt-4">
          Go to chat
        </ArrowLink>
      </section>
    </Page>
  );
}
