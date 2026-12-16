"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { ArrowUp, Camera, FileText, Images, MessageCircle, Mic, Paperclip, Plus, Square } from "lucide-react";
import { useMenu } from "./useMenu";

export interface AttachActions {
  camera: () => void;
  photos: () => void;
  files: () => void;
  sample: () => void;
  /** Demo only (v3): send the next message as if it came from WhatsApp. */
  whatsapp?: () => void;
}

const round = "flex size-11 shrink-0 items-center justify-center rounded-full transition-colors";

/** The message box, laid out like the Claude app: +, text, microphone, send or stop. */
export function Composer({
  draft,
  onDraft,
  onSend,
  pending,
  onStop,
  attach,
  placeholder = "Ask about a letter or your move…",
  context,
}: {
  draft: string;
  onDraft: (text: string) => void;
  onSend: () => void;
  /** A reply is on its way: the send button becomes stop. */
  pending: boolean;
  onStop: () => void;
  attach: AttachActions;
  placeholder?: string;
  /** Shown above the box, such as the document a chat is about. */
  context?: ReactNode;
}) {
  const [notice, setNotice] = useState("");

  return (
    <div className="shrink-0 px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-8 lg:pb-6">
      <div className="mx-auto max-w-[760px]">
        {context && <div className="mb-2 flex">{context}</div>}
        {notice && (
          <p role="status" className="mb-2 px-4 text-[13px] text-muted">
            {notice}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!pending && draft.trim()) onSend();
          }}
          className="flex items-center gap-1.5 rounded-[28px] border border-line bg-surface p-1.5 shadow-[0_2px_12px_rgba(15,47,43,0.06)] focus-within:border-ink/40"
        >
          <AttachMenu attach={attach} />
          <label htmlFor="ask" className="sr-only">
            Ask Dubai Welcome
          </label>
          <input
            id="ask"
            value={draft}
            onChange={(e) => {
              onDraft(e.target.value);
              if (notice) setNotice("");
            }}
            placeholder={placeholder}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent px-1.5 text-[16px] text-ink outline-none placeholder:text-muted"
          />
          <MicButton onText={(t) => onDraft(draft ? `${draft} ${t}` : t)} onNotice={setNotice} />
          {pending ? (
            <button type="button" onClick={onStop} aria-label="Stop the reply" className={`${round} bg-ink text-canvas`}>
              <Square size={14} strokeWidth={0} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim()}
              className={`${round} bg-amber text-dark-teal hover:bg-[#eaad6c] disabled:opacity-50`}
            >
              <ArrowUp size={19} strokeWidth={1.8} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

/** The + button: camera, photo library, files, or the sample letter. */
function AttachMenu({ attach }: { attach: AttachActions }) {
  const { open, toggle, close, wrapRef, buttonRef, menuProps } = useMenu();
  const pick = (fn: () => void) => () => {
    close();
    fn();
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Add a photo or document"
        className={`${round} bg-ink/5 text-ink hover:bg-ink/10 ${open ? "bg-ink/10" : ""}`}
      >
        <Plus size={21} strokeWidth={1.7} className={`transition-transform ${open ? "rotate-45" : ""}`} />
      </button>

      {open && (
        <div
          {...menuProps}
          aria-label="Add"
          className="absolute bottom-full left-0 z-20 mb-3 w-[min(280px,calc(100vw-32px))] rounded-[16px] border border-line bg-surface p-1.5 text-ink shadow-[0_12px_32px_rgba(15,47,43,0.22)]"
        >
          <Item icon={Camera} text="Take a photo" hint="Use the camera" onClick={pick(attach.camera)} />
          <Item icon={Images} text="Photos" hint="Choose from your library" onClick={pick(attach.photos)} />
          <Item icon={Paperclip} text="Files" hint="A PDF or an image" onClick={pick(attach.files)} />
          <div role="separator" className="my-1.5 border-t border-line" />
          <Item icon={FileText} text="Try a sample letter" hint="Made up, to see how it works" onClick={pick(attach.sample)} />
          {attach.whatsapp && (
            <Item
              icon={MessageCircle}
              text="Send as WhatsApp"
              hint="Demo: as if it came from your phone"
              onClick={pick(attach.whatsapp)}
            />
          )}
        </div>
      )}
    </div>
  );
}

function Item({
  icon: Icon,
  text,
  hint,
  onClick,
}: {
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  text: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left outline-none hover:bg-ink/5 focus-visible:bg-ink/5"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tile">
        <Icon size={18} strokeWidth={1.6} />
      </span>
      <span>
        <span className="block text-[15px] font-semibold">{text}</span>
        <span className="block text-[13px] text-muted">{hint}</span>
      </span>
    </button>
  );
}

// The browser's own speech recognition (Chrome, Edge, Safari). Not in every browser.
interface Recognition {
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

/** Voice typing: what is said goes into the box, to check before sending. */
function MicButton({ onText, onNotice }: { onText: (text: string) => void; onNotice: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  useEffect(() => () => rec.current?.stop(), []);

  const start = () => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      onNotice("Voice typing isn’t available in this browser. You can type instead.");
      return;
    }
    const r = new Ctor();
    r.lang = navigator.language || "en-GB";
    r.interimResults = false;
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript?.trim();
      if (text) onTextRef.current(text);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        onNotice("The microphone is blocked here. Allow it in your browser, or type instead.");
      }
    };
    r.onend = () => setListening(false);
    rec.current = r;
    try {
      r.start();
      setListening(true);
      onNotice("");
    } catch {
      onNotice("Voice typing couldn’t start. You can type instead.");
    }
  };

  return (
    <button
      type="button"
      onClick={() => (listening ? rec.current?.stop() : start())}
      aria-label={listening ? "Stop voice typing" : "Voice typing"}
      aria-pressed={listening}
      title={listening ? "Stop voice typing" : "Voice typing"}
      className={`${round} ${listening ? "animate-pulse bg-burnt text-white" : "text-muted hover:bg-ink/5 hover:text-ink"}`}
    >
      <Mic size={19} strokeWidth={1.6} />
    </button>
  );
}
