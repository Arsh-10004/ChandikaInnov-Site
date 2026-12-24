import { useLayoutEffect, useRef, useState } from "react";
import { testimonials } from "~/content";
import { Link } from "~/link";
import { ServicePicker } from "~/pickers";
import type { Hero as Scene } from "./stage";

/** Built once, then kept: coming back to the home page finds the scene as it was instead of loading it again. */
let kept: { canvas: HTMLCanvasElement; scene?: Promise<Scene>; seconds: number } | undefined;

/** The opening of the home page: every service on one board, which ends in the card where a client picks a problem. */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0); // which words are shown
  const [card, setCard] = useState(false);

  useLayoutEffect(() => {
    const section = root.current!;
    const own = (kept ??= { canvas: document.createElement("canvas"), seconds: 0 });
    const { canvas } = own;
    holder.current!.append(canvas);
    const wide = matchMedia("(min-width: 60rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)");
    let stop = () => {};

    const start = async () => {
      let cancelled = false;
      stop = () => { cancelled = true; };
      if (!own.scene) {
        // The first build is heavy, so it waits until the page has finished arriving.
        await (document as { activeViewTransition?: ViewTransition | null }).activeViewTransition?.finished;
        if (cancelled) return;
        own.scene ??= import("./circuit").then((m) => m.createCircuit(canvas));
      }
      const scene = await own.scene.catch((error) => {
        console.warn("3D opening unavailable, showing the still picture", error);
        canvas.dataset.failed = "";
      });
      if (cancelled || !scene) return;

      let [frame, last, shown] = [0, 0, -1];
      const aim = { x: 0, y: 0 };
      const pointer = { x: 0, y: 0 };
      const target = () => {
        const { top, height } = section.getBoundingClientRect();
        return 2 * Math.min(1, Math.max(0, -top / (height - innerHeight)));
      };
      const moved = () => target() !== shown || Math.hypot(aim.x - pointer.x, aim.y - pointer.y) >= 0.02;
      let still = 0; // seconds since anything was scrolled or pointed at
      const calm = () => own.seconds > 3 && still > 1 && !moved(); // the first three seconds are the lights coming on
      const draw = (now: number) => {
        const passed = Math.min(0.05, Math.max(0, now - last) / 1000);
        last = now;
        own.seconds += passed;
        const to = target();
        const follow = 1 - Math.exp(-passed * 8);
        shown = shown < 0 || Math.abs(to - shown) < 0.0005 ? to : shown + (to - shown) * follow;
        pointer.x += (aim.x - pointer.x) * follow * 0.4;
        pointer.y += (aim.y - pointer.y) * follow * 0.4;
        still = moved() ? 0 : still + passed;
        scene.frame(shown, own.seconds, pointer, calm());
        setStep(shown < 0.5 ? 0 : shown < 1.35 ? 1 : 2);
        setCard(shown > 1.6);
      };
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        // Left alone, the lights run at half the frames, which halves the work for the graphics chip.
        if (now - last < 28 && calm()) return;
        draw(now);
      };
      const resize = () => {
        const box = section.querySelector<HTMLElement>(".opening-card")!;
        const { clientWidth, clientHeight, offsetTop } = canvas; // it starts above the view, behind the menu bar
        scene.resize(clientWidth, clientHeight + offsetTop, { left: box.offsetLeft, top: box.offsetTop - box.offsetHeight / 2, width: box.offsetWidth, height: box.offsetHeight }, -offsetTop);
        draw(performance.now()); // resizing clears the picture
      };
      const point = (e: PointerEvent) => Object.assign(aim, { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 });
      // Nothing is drawn while the opening is off screen; a hidden tab stops by itself.
      const watch = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
      });
      resize();
      canvas.dataset.ready = "";
      watch.observe(section);
      addEventListener("resize", resize);
      addEventListener("pointermove", point, { passive: true });
      stop = () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        watch.disconnect();
        removeEventListener("resize", resize);
        removeEventListener("pointermove", point);
      };
    };

    const change = () => {
      stop();
      stop = () => {};
      if (wide.matches) start();
    };
    change();
    wide.addEventListener("change", change);
    return () => {
      wide.removeEventListener("change", change);
      stop();
    };
  }, []);

  return (
    <section className="opening" ref={root} data-step={step} data-card={card || undefined}>
      <div className="opening-stage">
        <div className="opening-view">
          <picture className="opening-still">
            <source media="(max-width: 59.99rem), (max-height: 33.99rem), (prefers-reduced-motion: reduce)" srcSet="/images/hero-small.webp" />
            <img src="/images/hero.webp" alt="A circuit board with the Chandika Innov emblem on its processor and one chip for each service." fetchPriority="high" decoding="sync" />
          </picture>
          <div ref={holder} aria-hidden="true" />
          <div className="opening-words">
            <div className="hero">
              <h1>We turn scattered work into one system</h1>
              <p>Custom software, AI automation and CRM for small and mid-size companies, built and supported by one team.</p>
              <p className="actions">
                <Link className="button" to="/contacts">Tell us about your project</Link>
                <Link to="/how-we-work">See how a project runs</Link>
              </p>
            </div>
            <div>
              <h2>Every service connected, one team behind it</h2>
              <p>Build it, modernize it, run it. The parts work together, and you talk to one team about all of them.</p>
            </div>
            <div>
              <h2>What is slowing you down?</h2>
              <p>Pick the problem that sounds like yours and see how we solve it.</p>
              <p><Link to="/services">See all services</Link></p>
            </div>
          </div>
          <div className="opening-card"><ServicePicker /></div>
        </div>
        <p className="proof">
          <span>Clients who speak for us</span>
          {testimonials.map((t) => <Link key={t.client} to="/our-work">{t.client.replace(/ (Pvt\. Ltd\.|Technology Services Pvt\. Ltd\.)$/, "")}</Link>)}
        </p>
      </div>
    </section>
  );
}
