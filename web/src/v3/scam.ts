// The scam check for the /v3 copy. Plain rules run in the browser on the text
// itself: no model, nothing sent anywhere. It names the warning signs it finds
// and never calls a message safe.

export type Lang = "en" | "ar";

/** Text with inline code (an address), kept left to right inside Arabic. */
export type Part = string | { code: string };

export type SignId = "borrowed-name" | "short-link" | "odd-ending" | "pay-by-link" | "rush" | "codes";

export interface Sign {
  id: SignId;
  key: string;
  /** Where the sign sits in the message, for the highlight. */
  range?: [number, number];
  text: Record<Lang, Part[]>;
}

export type Level = "scam" | "warning" | "none";

export interface Verdict {
  level: Level;
  lang: Lang;
  headline: Record<Lang, string>;
  note?: Record<Lang, string>;
  signs: Sign[];
  steps: Record<Lang, string[]>;
}

interface Body {
  /** As it reads in a sentence: "the RTA", "DEWA". */
  en: string;
  ar: string;
  names: RegExp[];
  domain: string;
}

// Official bodies a message may borrow a name from, with their own web addresses.
const BODIES: Body[] = [
  { en: "the RTA", ar: "هيئة الطرق والمواصلات", names: [/\bRTA\b/i, /هيئة الطرق/], domain: "rta.ae" },
  { en: "Dubai Police", ar: "شرطة دبي", names: [/dubai\s*police/i, /شرطة دبي/], domain: "dubaipolice.gov.ae" },
  { en: "DEWA", ar: "هيئة كهرباء ومياه دبي", names: [/\bDEWA\b/i, /كهرباء ومياه دبي/], domain: "dewa.gov.ae" },
  { en: "MOHRE", ar: "وزارة الموارد البشرية والتوطين", names: [/\bMOHRE\b/i], domain: "mohre.gov.ae" },
  { en: "ICP", ar: "الهيئة الاتحادية للهوية والجنسية", names: [/\bICP\b/i], domain: "icp.gov.ae" },
  { en: "GDRFA", ar: "الإدارة العامة للإقامة وشؤون الأجانب", names: [/\bGDRFA\b/i], domain: "gdrfad.gov.ae" },
];

const SHORTENERS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "t.ly",
  "cutt.ly",
  "rb.gy",
  "is.gd",
  "ow.ly",
  "s.id",
  "tiny.cc",
  "shorturl.at",
  "rebrand.ly",
];

const ODD_ENDINGS = ["top", "xyz", "icu", "click", "buzz", "cfd", "sbs", "rest", "cyou", "monster", "quest", "lol", "tk"];

const LINK = /(?:https?:\/\/)?(?:www\.)?((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,})(?:\/[^\s<>"'،]*)?/gi;

const PAY = { en: /\b(pay|payment|settle|transfer)\b/i, ar: /(ادفع|الدفع|سدد|سداد|حوّل|تحويل)/ };
const RUSH = {
  en: [/\bwithin\s+\d+\s*(hours?|days?|minutes?)\b/i, /\b(today|immediately|urgent(ly)?|right now|final notice|last chance)\b/i],
  ar: [/خلال\s*\d+\s*(ساعة|ساعات|يوم|أيام|دقيقة)/, /(فوراً|فورا|اليوم|عاجل|آخر فرصة|الآن)/],
};
const CODES = {
  en: /\b(OTP|one[- ]time (code|password)|PIN|password|CVV|card number|verification code)\b/i,
  ar: /(رمز التحقق|كلمة المرور|الرقم السري|رقم البطاقة)/,
};
const FINE = { en: /\b(fine|fines|violation|black point)\b/i, ar: /(مخالفة|غرامة|نقطة سوداء)/ };

interface Link {
  start: number;
  end: number;
  host: string;
}

export function findLinks(text: string): Link[] {
  return [...text.matchAll(LINK)].map((m) => ({
    start: m.index ?? 0,
    end: (m.index ?? 0) + m[0].length,
    host: m[1].toLowerCase(),
  }));
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function onDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

function firstMatch(text: string, patterns: RegExp[]): [number, number, string] | undefined {
  for (const pattern of patterns) {
    const m = pattern.exec(text);
    if (m) return [m.index, m.index + m[0].length, m[0]];
  }
  return undefined;
}

export function detectLang(text: string): Lang {
  return /[؀-ۿ]/.test(text) ? "ar" : "en";
}

export function check(text: string): Verdict {
  const lang = detectLang(text);
  const links = findLinks(text);
  const signs: Omit<Sign, "key">[] = [];

  // A link that uses an official body's name without being on its own address.
  const body = BODIES.find((b) => b.names.some((n) => n.test(text)));
  const borrowed = body ? links.find((l) => !onDomain(l.host, body.domain)) : undefined;
  const odd = links.find((l) => ODD_ENDINGS.includes(l.host.split(".").pop() ?? ""));

  if (body && borrowed) {
    const ending = odd === borrowed ? `.${borrowed.host.split(".").pop()}` : undefined;
    signs.push({
      id: "borrowed-name",
      range: [borrowed.start, borrowed.end],
      text: {
        en: [
          `The address only borrows ${body.en}'s name. ${capital(body.en)}'s own website is `,
          { code: body.domain },
          ...(ending ? [", and this address ends in ", { code: ending }, ", an ending no UAE government body uses."] : ["."]),
        ],
        ar: [
          `العنوان يستعير اسم ${body.ar} فقط. موقعها الرسمي هو `,
          { code: body.domain },
          ...(ending ? ["، وهذا العنوان ينتهي بـ ", { code: ending }, "، ولا تستخدم أي جهة حكومية في الإمارات هذه النهاية."] : ["."]),
        ],
      },
    });
  } else if (odd) {
    const ending = `.${odd.host.split(".").pop()}`;
    signs.push({
      id: "odd-ending",
      range: [odd.start, odd.end],
      text: {
        en: ["The address ends in ", { code: ending }, ", an ending no UAE government body uses."],
        ar: ["ينتهي العنوان بـ ", { code: ending }, "، ولا تستخدم أي جهة حكومية في الإمارات هذه النهاية."],
      },
    });
  }

  const short = links.find((l) => SHORTENERS.some((s) => onDomain(l.host, s)));
  if (short) {
    signs.push({
      id: "short-link",
      range: [short.start, short.end],
      text: {
        en: ["A short link (", { code: short.host }, ") hides where it really goes."],
        ar: ["رابط مختصر (", { code: short.host }, ") يخفي وجهته الحقيقية."],
      },
    });
  }

  const pay = PAY[lang].exec(text) ?? PAY.en.exec(text);
  if (pay && links.length > 0) {
    signs.push({
      id: "pay-by-link",
      range: [pay.index, pay.index + pay[0].length],
      text: {
        en: ["It asks you to pay through a link in a message. Pay only in the official app or website, opened yourself."],
        ar: ["تطلب منك الدفع عبر رابط في رسالة. ادفع فقط عبر التطبيق أو الموقع الرسمي بعد أن تفتحه بنفسك."],
      },
    });
  }

  const codes = CODES[lang].exec(text) ?? CODES.en.exec(text);
  if (codes) {
    signs.push({
      id: "codes",
      range: [codes.index, codes.index + codes[0].length],
      text: {
        en: ["It asks for a code, a password or card details."],
        ar: ["تطلب رمزًا أو كلمة مرور أو بيانات بطاقة."],
      },
    });
  }

  const rush = firstMatch(text, [...RUSH[lang], ...(lang === "ar" ? RUSH.en : [])]);
  if (rush) {
    signs.push({
      id: "rush",
      range: [rush[0], rush[1]],
      text: { en: [`It rushes you: “${rush[2]}”.`], ar: [`تستعجلك: «${rush[2]}».`] },
    });
  }

  const strong = signs.filter((s) => ["borrowed-name", "short-link", "pay-by-link", "codes"].includes(s.id)).length;
  const level: Level = strong >= 2 || (strong >= 1 && signs.length >= 2) ? "scam" : signs.length > 0 ? "warning" : "none";

  const isFine = FINE.en.test(text) || FINE.ar.test(text);
  const steps: Record<Lang, string[]> = { en: [], ar: [] };
  if (links.length > 0 && level !== "none") {
    steps.en.push("Don't tap the link.");
    steps.ar.push("لا تضغط على الرابط.");
  } else if (links.length > 0) {
    steps.en.push("Open the official app or website yourself, rather than the link.");
    steps.ar.push("افتح التطبيق أو الموقع الرسمي بنفسك بدلًا من الرابط.");
  }
  if (isFine) {
    steps.en.push("Check fines only in the official apps: RTA Dubai or DubaiNow.");
    steps.ar.push("تحقق من المخالفات فقط في التطبيقات الرسمية: تطبيق هيئة الطرق والمواصلات أو تطبيق «دبي الآن».");
  } else if (body) {
    steps.en.push(`Check with ${body.en} through its own app or website.`);
    steps.ar.push(`تحقق مع ${body.ar} عبر تطبيقها أو موقعها الرسمي.`);
  } else {
    steps.en.push("Check with the sender through their own app or website, not through the message.");
    steps.ar.push("تحقق من الجهة المرسلة عبر تطبيقها أو موقعها الرسمي، لا عبر الرسالة.");
  }
  if (codes) {
    steps.en.push("Never share a code, a password or card details by message.");
    steps.ar.push("لا تشارك أي رمز أو كلمة مرور أو بيانات بطاقة في رسالة.");
  }
  if (level !== "none") {
    steps.en.push("Report it to Dubai Police, then delete it.");
    steps.ar.push("أبلغ شرطة دبي عن الرسالة، ثم احذفها.");
  }

  return {
    level,
    lang,
    headline: {
      scam: { en: "Very likely a scam", ar: "على الأرجح رسالة احتيال" },
      warning: { en: "Warning signs found", ar: "توجد علامات تحذير" },
      none: { en: "No warning signs found", ar: "لم نجد علامات تحذير" },
    }[level],
    note:
      level === "none"
        ? {
            en: "That does not make it safe. If it asks you to do something, check with the sender through their own app or website.",
            ar: "هذا لا يعني أنها آمنة. إذا طلبت منك شيئًا، فتحقق من الجهة المرسلة عبر تطبيقها أو موقعها الرسمي.",
          }
        : undefined,
    // Most telling sign first; each keeps its own letter for the highlight.
    signs: signs.map((s, i) => ({ ...s, key: String.fromCharCode(97 + i) })),
    steps,
  };
}

/** The message split around the parts each sign points at. */
export function segments(text: string, signs: Sign[]): (string | { key: string; text: string })[] {
  const ranges = signs
    .filter((s): s is Sign & { range: [number, number] } => Boolean(s.range))
    .sort((a, b) => a.range[0] - b.range[0]);
  const out: (string | { key: string; text: string })[] = [];
  let at = 0;
  for (const s of ranges) {
    const [start, end] = s.range;
    if (start < at) continue;
    if (start > at) out.push(text.slice(at, start));
    out.push({ key: s.key, text: text.slice(start, end) });
    at = end;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/** Dots in addresses put in brackets, so a link can't be opened by mistake. */
export function defang(text: string): string {
  return text.replace(LINK, (m) => m.replace(/\./g, "[.]"));
}
