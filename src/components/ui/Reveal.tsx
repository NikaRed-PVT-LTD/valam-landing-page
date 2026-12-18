import { motion, useInView, useReducedMotion } from "framer-motion";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

type Props = { children: ReactNode; delay?: number; y?: number; x?: number; className?: string; as?: "div" | "li" | "section" | "article" };

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Slides content in as it enters the viewport. The prerendered HTML is always visible (no-JS readers,
 * crawlers and slow hydration never see a blank page). After hydration, only content still below the
 * fold is hidden, before the browser paints it, and then revealed on scroll. Honors reduced motion.
 */
export function Reveal({ children, delay = 0, y = 28, x = 0, className, as = "div" }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const [armed, setArmed] = useState(false);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (el.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, [reduce]);
  const hidden = armed && !inView;
  const M = motion[as];
  return (
    <M
      ref={ref as never}
      className={className}
      initial={false}
      animate={hidden ? { opacity: 0, y, x } : { opacity: 1, y: 0, x: 0 }}
      transition={hidden ? { duration: 0 } : { duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}
