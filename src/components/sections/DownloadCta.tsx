import { Reveal, Section } from "@/components/ui";
import { SlashLink as Link } from "@/components/ui/SlashLink";
import { home, site } from "@/lib/content";
import { usePlatform } from "@/lib/usePlatform";

export function DownloadCta() {
  const d = home.download;
  const platform = usePlatform();
  const play = site.stores.android;
  const hasPlay = Boolean(play.available && play.href);
  // iPhone visitors cannot use the Play button, so their path leads; everyone else gets Play first.
  const iosFirst = platform === "ios" || !hasPlay;

  const mailto = `mailto:${site.supportEmail}?subject=${encodeURIComponent(d.iosSubject)}&body=${encodeURIComponent(d.iosBody)}`;

  const playBlock = hasPlay && (
    <div className={iosFirst ? "cta-alt" : "cta-play"} key="play">
      {iosFirst && <p className="cta-alt__label">{d.androidLabel}</p>}
      <a className={`btn ${iosFirst ? "btn--ghost" : "btn--primary btn--lg"}`} href={play.href} target="_blank" rel="noopener">
        {d.playCta}
      </a>
      {!iosFirst && <p className="cta-play__note">{d.playNote}</p>}
    </div>
  );

  const iosBlock = (
    <div className={iosFirst ? "cta-play" : "cta-alt"} key="ios">
      <p className={iosFirst ? "cta-play__lead" : "cta-alt__label"}>{d.iosLabel}</p>
      <a className={`btn ${iosFirst ? "btn--primary btn--lg" : "btn--ghost"}`} href={mailto}>{d.iosCta}</a>
      <p className="cta-alt__consent">
        {d.consentBefore}<a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>{d.consentMiddle}<Link to="/privacy-policy">{d.consentLink}</Link>.
      </p>
    </div>
  );

  return (
    <Section id={d.id} tone="dark">
      <Reveal className="cta-box">
        <h2>{d.title}</h2>
        <p>{d.body}</p>
        {iosFirst ? [iosBlock, playBlock] : [playBlock, iosBlock]}
      </Reveal>
    </Section>
  );
}
