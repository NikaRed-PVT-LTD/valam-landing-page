import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Icon, PhoneFrame, Section } from "@/components/ui";
import { home } from "@/lib/content";

const AUTO_MS = 5500;

export function Showcase({ bare }: { bare?: boolean; more?: boolean }) {
  const s = home.showcase;
  const n = s.screens.length;
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false); // hover or focus inside: pause for now
  const [stopped, setStopped] = useState(false); // the visitor took control: never auto-advance again
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const running = !hold && !stopped && !reduce;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((k) => (k + 1) % n), AUTO_MS);
    return () => clearTimeout(t);
  }, [i, running, n]);

  const choose = (idx: number, focus = false) => {
    setStopped(true);
    setI(idx);
    if (focus) tabs.current[idx]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    choose((map[e.key] + n) % n, true);
  };

  const cur = s.screens[i];
  return (
    <Section id="screens" eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} bare={bare}>
      <div
        className="showcase"
        onMouseEnter={() => setHold(true)}
        onMouseLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false); }}
      >
        <div className="showcase__side">
          <div className="tabs" role="tablist" aria-label="App screens" aria-orientation="vertical" onKeyDown={onKey}>
            {s.screens.map((sc, idx) => (
              <button
                key={sc.id}
                ref={(el) => { tabs.current[idx] = el; }}
                id={`screen-tab-${sc.id}`}
                role="tab"
                className="tab"
                aria-selected={idx === i}
                aria-controls="screen-panel"
                tabIndex={idx === i ? 0 : -1}
                onClick={() => choose(idx)}
              >
                <span className="tab__head">{sc.label}<span className="tab__sub">{sc.title}</span></span>
                <span className="tab__body">{sc.body}</span>
                <span className="bar" aria-hidden="true">{idx === i && running && <motion.i key={i} initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: AUTO_MS / 1000, ease: "linear" }} />}</span>
              </button>
            ))}
          </div>
          {!reduce && (
            <button type="button" className="showcase__toggle" onClick={() => setStopped((v) => !v)}>
              <Icon name={stopped ? "play" : "pause"} size={14} />
              {stopped ? "Play tour" : "Pause tour"}
            </button>
          )}
        </div>
        <div id="screen-panel" role="tabpanel" aria-labelledby={`screen-tab-${cur.id}`} className="showcase__panel">
          <p className="showcase__caption"><strong>{cur.title}</strong> {cur.body}</p>
          <PhoneFrame>
            <AnimatePresence mode="wait" initial={false}>
              <motion.img key={cur.id} src={cur.src} alt={cur.alt} width={900} height={1957} loading="lazy" decoding="async" initial={reduce ? false : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} style={{ position: "absolute", inset: 0 }} />
            </AnimatePresence>
          </PhoneFrame>
        </div>
      </div>
    </Section>
  );
}
