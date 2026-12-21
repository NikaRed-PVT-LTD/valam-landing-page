import { Button, Icon, Reveal, Section } from "@/components/ui";
import { home } from "@/lib/content";

// Home-page privacy section: where data can go, drawn as places rather than a grid of claims.
export function DataMap() {
  const m = home.dataMap;
  return (
    <Section id="privacy" tone="tint" title={m.title} subtitle={m.subtitle}>
      <Reveal className="dmap">
        <div className="dmap__home">
          <p className="dmap__tag dmap__tag--on">{m.phone.tag}</p>
          <h3><Icon name="lock" size={22} />{m.phone.name}</h3>
          <ul>
            {m.phone.items.map((t) => <li key={t}><Icon name="check" size={18} />{t}</li>)}
          </ul>
          <p className="dmap__footer">{m.footer}</p>
        </div>
        <div className="dmap__optional">
          {m.optional.map((o) => (
            <div className="dmap__place" key={o.name}>
              <p className="dmap__tag">{o.tag}</p>
              <h3>{o.name}</h3>
              <p>{o.body}</p>
            </div>
          ))}
        </div>
      </Reveal>
      <p className="dmap__more"><Button href={m.link.href} variant="ghost" arrow>{m.link.label}</Button></p>
    </Section>
  );
}
