import { useLayoutEffect, useRef } from "react";
import { Link as RouterLink, type LinkProps, NavLink as RouterNavLink, type NavLinkProps, useViewTransitionState } from "react-router";
import { services } from "./content";

// Every link in the site comes from here, so every page change is prepared early and moves the same way (see "Page changes" in app.css).

const pictures: Record<string, string> = {
  "/how-we-work": "/images/steps.webp",
  "/about-us": "/images/mark.webp",
  ...Object.fromEntries(services.map((s) => [`/services/${s.slug}`, s.photo])),
};

/** The router fetches the next page's code when someone points at a link; this fetches its opening picture too. */
const early = ({ to }: { to: LinkProps["to"] }) => {
  const fetchPicture = () => {
    const src = to === "/" ? `/images/hero${innerWidth < 960 ? "-small" : ""}.webp` : pictures[String(to)];
    if (src) new Image().src = src;
  };
  return { viewTransition: true, prefetch: "intent", onPointerOver: fetchPicture, onFocusCapture: fetchPicture } as const;
};

export const Link = (props: LinkProps) => <RouterLink {...early(props)} {...props} />;
export const NavLink = (props: NavLinkProps) => <RouterNavLink {...early(props)} {...props} />;

/** A picture that belongs to the page `of`. Its small copy in a list grows into the large one at the top of that page, and back. */
export function Picture({ of, ...props }: React.ComponentProps<"img"> & { of: string }) {
  const image = useRef<HTMLImageElement>(null);
  const moving = useViewTransitionState(of);
  useLayoutEffect(() => {
    if (!moving) return;
    const { style } = image.current!;
    // After the scroll position is restored: a picture outside the window must not fly through it.
    queueMicrotask(() => {
      const { top, bottom } = image.current?.getBoundingClientRect() ?? { top: 0, bottom: 0 };
      if (bottom > 0 && top < innerHeight) style.viewTransitionName = `picture${of.replaceAll("/", "-")}`;
    });
    return () => { style.viewTransitionName = ""; };
  }, [moving, of]);
  return <img decoding="sync" {...props} ref={image} style={{ viewTransitionClass: "picture" }} />;
}
