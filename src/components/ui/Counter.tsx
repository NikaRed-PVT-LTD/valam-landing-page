import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** Counts up when scrolled into view. Server and first paint show the final value. */
export function Counter({ value, suffix = "", countUp = true }: { value: number; suffix?: string; countUp?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!countUp || !inView || reduce || value === 0) return;
    const c = animate(0, value, { duration: 1.6, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [countUp, inView, reduce, value]);
  return <b ref={ref}>{n}{suffix}</b>;
}
