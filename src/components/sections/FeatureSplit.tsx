import { Button, Icon, PhoneFrame, Reveal, Section } from "@/components/ui";
import { home } from "@/lib/content";

// Home-page version of Features: one real screen beside a plain list, instead of a grid of identical cards.
export function FeatureSplit({ limit = 4 }: { limit?: number }) {
  const f = home.features;
  const img = home.featureSplit.image;
  return (
    <Section id="features" tone="tint" title={f.title} subtitle={f.subtitle}>
      <div className="fsplit">
        <Reveal className="fsplit__phone"><PhoneFrame src={img.src} alt={img.alt} /></Reveal>
        <div>
          <ul className="fsplit__list">
            {f.items.slice(0, limit).map((it) => (
              <li key={it.title}>
                <span className="fsplit__ico" aria-hidden="true"><Icon name={it.icon} size={20} /></span>
                <div>
                  <h3>{it.title}</h3>
                  <p>{it.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button href="/features" variant="ghost" arrow>See all features</Button>
        </div>
      </div>
    </Section>
  );
}
