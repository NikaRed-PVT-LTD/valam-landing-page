import type { ReactNode } from "react";
import { Container } from "./Container";
import { Reveal } from "./Reveal";

type Props = { id?: string; tone?: "light" | "tint" | "dark"; eyebrow?: string; title?: string; subtitle?: ReactNode; children: ReactNode; headingLevel?: 1 | 2; bare?: boolean };

// `eyebrow` is still accepted from content but no longer rendered: the heading carries the section.
export function Section({ id, tone = "light", title, subtitle, children, bare }: Props) {
  const cls = tone === "dark" ? "section section--dark" : tone === "tint" ? "section section--tint" : "section";
  return (
    <section id={id} className={cls} aria-labelledby={id && title && !bare ? `${id}-title` : undefined} aria-label={bare && title ? title : undefined}>
      <Container>
        {title && !bare && (
          <Reveal className="section-head">
            <h2 id={id ? `${id}-title` : undefined}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </Reveal>
        )}
        {children}
      </Container>
    </section>
  );
}
