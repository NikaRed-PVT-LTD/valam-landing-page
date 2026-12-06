import { forwardRef } from "react";
import { Link, type LinkProps } from "react-router-dom";

// GitHub Pages 301s /x to /x/, so link straight to the trailing-slash URL and skip the redirect hop.
export const withSlash = (to: string) => {
  const m = /^([^?#]*)(.*)$/.exec(to)!;
  const [, p, rest] = m;
  const isPage = p.startsWith("/") && p !== "/" && !p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p);
  return (isPage ? p + "/" : p) + rest;
};

export const SlashLink = forwardRef<HTMLAnchorElement, LinkProps>(({ to, ...rest }, ref) => (
  <Link ref={ref} to={typeof to === "string" ? withSlash(to) : to} {...rest} />
));
SlashLink.displayName = "SlashLink";
