import { Accordion, Button, Section } from "@/components/ui";
import { SlashLink as Link } from "@/components/ui/SlashLink";
import { faq, home } from "@/lib/content";

export function Faq({ limit, bare }: { limit?: number; bare?: boolean }) {
  const f = home.faqIntro;
  // Link the "Write to us" phrase in the subtitle to the contact page.
  const [pre, post] = f.subtitle.split("Write to us");
  const subtitle = post === undefined ? f.subtitle : <>{pre}<Link to="/contact">Write to us</Link>{post}</>;
  return (
    <Section id={f.id} eyebrow={f.eyebrow} title={f.title} subtitle={subtitle} bare={bare}>
      <Accordion items={limit ? faq.items.slice(0, limit) : faq.items} />
      {limit && <p style={{ textAlign: "center", marginTop: 32 }}><Button href="/faq" variant="ghost" arrow>Read all questions</Button></p>}
    </Section>
  );
}
