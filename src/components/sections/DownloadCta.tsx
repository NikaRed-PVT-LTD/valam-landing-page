import { type FormEvent, useState } from "react";
import { Button, Reveal, Section } from "@/components/ui";
import { home, site } from "@/lib/content";

export function DownloadCta() {
  const d = home.download;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "mail" | "err">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState("err"); return; }
    setState("busy");
    try {
      if (d.endpoint) {
        const r = await fetch(d.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
        if (!r.ok) throw new Error("request failed");
      } else {
        // No list endpoint yet: hand off to the visitor's mail app. Nothing is sent until they press send,
        // so never claim success here.
        window.location.href = `mailto:${site.supportEmail}?subject=${encodeURIComponent("Valam launch list")}&body=${encodeURIComponent(`Please add ${email} to the Valam launch list.`)}`;
        setState("mail");
        return;
      }
      setState("ok");
      setEmail("");
    } catch {
      setState("err");
    }
  };

  const play = site.stores.android;
  return (
    <Section id={d.id} tone="dark">
      <Reveal className="cta-box">
        <h2>{d.title}</h2>
        <p>{d.body}</p>
        {play.available && play.href && (
          <div className="cta-play">
            <a className="btn btn--primary btn--lg" href={play.href} target="_blank" rel="noopener">
              {d.playCta}
            </a>
            <p className="cta-play__note">{d.playNote}</p>
          </div>
        )}
        <div className="cta-ios">
          <p className="cta-ios__label">{d.iosLabel}</p>
          <form className="form" onSubmit={submit} noValidate>
            <label htmlFor="launch-email" className="sr-only">{d.formLabel}</label>
            <input id="launch-email" className="input" type="email" inputMode="email" autoComplete="email" placeholder={d.placeholder} value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby="launch-msg" aria-invalid={state === "err"} />
            <Button type="submit" variant="ghost" disabled={state === "busy"}>{d.button}</Button>
          </form>
          <div id="launch-msg" role="status" className={`form-msg ${state === "ok" || state === "mail" ? "form-msg--ok" : state === "err" ? "form-msg--err" : ""}`}>
            {state === "ok" ? d.success
              : state === "mail" ? <>Your email app should open with a message to {site.supportEmail}. Press send to join the list. If nothing opened, write to <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.</>
              : state === "err" ? d.error : ""}
          </div>
          <p className="cta-ios__consent">{d.consent}</p>
        </div>
      </Reveal>
    </Section>
  );
}
