import { useEffect, useState } from "react";
import { site } from "@/lib/content";

export type Platform = "android" | "ios" | "other";

// Prerendered HTML has no user agent, so every visitor first gets the neutral version ("other").
// After hydration the CTA adapts: Android goes straight to Google Play, iPhone gets the iOS path first.
export function usePlatform(): Platform {
  const [p, setP] = useState<Platform>("other");
  useEffect(() => {
    const ua = navigator.userAgent;
    const iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    if (/android/i.test(ua)) setP("android");
    else if (/iphone|ipad|ipod/i.test(ua) || iPadOS) setP("ios");
  }, []);
  return p;
}

/** Where a generic "Get the app" button should go for this visitor. */
export function appHref(p: Platform): string {
  const play = site.stores.android;
  return p === "android" && play.available && play.href ? play.href : site.cta.href;
}
