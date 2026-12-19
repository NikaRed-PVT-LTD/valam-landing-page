import { motion, useReducedMotion } from "framer-motion";
import { Blobs } from "@/components/media/Blobs";
import { GrowthLine } from "@/components/media/GrowthLine";
import { Button, Icon, PhoneFrame } from "@/components/ui";
import { home } from "@/lib/content";
import { appHref, usePlatform } from "@/lib/usePlatform";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const h = home.hero;
  const platform = usePlatform();
  const primaryHref = h.primaryCta.href === "/#download" ? appHref(platform) : h.primaryCta.href;
  const [before, after] = h.title.split(h.highlight);
  // Headline, lead and CTAs ship visible in the prerendered HTML (they are the LCP and the first action).
  // The one entrance moment is the phone settling into place; it never starts hidden.
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Blobs />
      <GrowthLine className="hero__line" />
      <div className="container hero__grid">
        <div>
          <h1 id="hero-title">
            {before}<span className="grad">{h.highlight}</span>{after}
          </h1>
          <p className="lead">{h.subtitle}</p>
          <div className="hero__cta">
            <Button href={primaryHref} arrow>{h.primaryCta.label}</Button>
            <Button href={h.secondaryCta.href} variant="ghost"><Icon name="play" size={16} />{h.secondaryCta.label}</Button>
          </div>
          <p className="hero__avail">{h.availability}</p>
          <ul className="chips" aria-label="Highlights">
            {h.trust.map((t) => <li className="chip" key={t}><Icon name="check" size={16} />{t}</li>)}
          </ul>
        </div>
        <motion.div className="hero__phone" initial={reduce ? false : { y: 40, rotate: 3 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: 0.15, ease: EASE }}>
          <PhoneFrame src={h.heroImage.src} alt={h.heroImage.alt} priority />
          {h.floating.map((f, i) => (
            <motion.div
              key={f.label}
              className={`float-card float-card--${f.position}`}
              initial={reduce ? false : { y: 16 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: 0.5 + i * 0.15, ease: EASE }}
            >
              <span className="ico"><Icon name={f.icon} /></span>
              <div><strong>{f.label}</strong>{f.value}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
