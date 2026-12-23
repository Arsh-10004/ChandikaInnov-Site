import { useLayoutEffect, useRef, useState } from "react";
import { testimonials } from "~/content";
import { Link } from "~/link";
import { ServicePicker } from "~/pickers";
import type { Tag } from "./scene";

const notes: { tag: Tag; text: string }[] = [
  { tag: "laptop", text: "Our services" },
  { tag: "steps", text: "Six steps" },
  { tag: "envelope", text: "Every enquiry gets a reply" },
  { tag: "feedback", text: "Client words" },
  { tag: "promises", text: "Three promises" },
];

/** Built once, then kept: coming back to the home page finds the desk as it was instead of loading it again. */
let kept: { canvas: HTMLCanvasElement; desk?: Promise<Awaited<ReturnType<typeof import("./scene").createDesk>>> } | undefined;

/** The opening of the home page: the company on one desk, which gathers into one card: the problem a client arrives with. */
export function Desk() {
  const root = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0); // which words are shown
  const [stage, setStage] = useState("open"); // what lies on the desk: labels, moving papers or the card

  useLayoutEffect(() => {
    const section = root.current!;
    kept ??= { canvas: document.createElement("canvas") };
    const { canvas } = kept;
    holder.current!.append(canvas);
    const wide = matchMedia("(min-width: 60rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)");
    let stop = () => {};

    const start = async () => {
      let cancelled = false;
      let frame = 0;
      stop = () => { cancelled = true; };
      if (!kept!.desk) {
        // The first build is heavy, so it waits until the page has finished arriving.
        await (document as { activeViewTransition?: ViewTransition | null }).activeViewTransition?.finished;
        if (cancelled) return;
        kept!.desk ??= import("./scene").then((scene) => scene.createDesk(canvas));
      }
      const desk = await kept!.desk.catch((error) => console.warn("3D desk unavailable, keeping the still picture", error));
      if (cancelled || !desk) return;

      const labels = [...section.querySelectorAll<HTMLElement>("[data-tag]")];
      let shown = -1;
      const target = () => {
        const { top, height } = section.getBoundingClientRect();
        return 2 * Math.min(1, Math.max(0, -top / (height - innerHeight)));
      };
      const tick = () => {
        frame = 0;
        const to = target();
        shown = shown < 0 || Math.abs(to - shown) < 0.002 ? to : shown + (to - shown) * 0.16;
        desk.pose(shown);
        setStep(shown < 0.45 ? 0 : shown < 1.16 ? 1 : 2);
        setStage(shown < 0.55 ? "open" : shown < 1 ? "labels" : shown < 1.34 ? "moving" : "card");
        labels.forEach((label) => {
          const [x, y] = desk.locate(label.dataset.tag as Tag);
          label.style.transform = `translate(${x}px, ${y}px)`;
        });
        if (shown !== to) frame = requestAnimationFrame(tick);
      };
      // Nothing is drawn while the desk is still or off screen.
      const wake = () => { if (!frame && section.getBoundingClientRect().bottom > 0) frame = requestAnimationFrame(tick); };
      const resize = () => {
        const card = section.querySelector<HTMLElement>(".desk-screen")!;
        const { clientWidth, clientHeight, offsetTop } = canvas; // it starts above the view, behind the menu bar
        desk.resize(clientWidth, clientHeight + offsetTop, { left: card.offsetLeft, top: card.offsetTop - card.offsetHeight / 2, width: card.offsetWidth }, -offsetTop);
        shown = -1;
        wake();
      };
      resize();
      canvas.dataset.ready = "";
      addEventListener("scroll", wake, { passive: true });
      addEventListener("resize", resize);
      stop = () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        removeEventListener("scroll", wake);
        removeEventListener("resize", resize);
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
    <section className="desk" ref={root} data-step={step} data-stage={stage}>
      <div className="desk-stage">
        <div className="desk-view">
        <picture className="desk-still">
          <source media="(max-width: 59.99rem)" srcSet="/images/desk-small.webp" />
          <img src="/images/desk.webp" alt="A desk with an old laptop listing our services, our six steps, our promises on a clipboard, client feedback and an envelope with our address." fetchPriority="high" decoding="sync" />
        </picture>
        <div ref={holder} aria-hidden="true" />

        <div className="desk-notes" aria-hidden="true">
          {notes.map((n) => <span key={n.tag} data-tag={n.tag}><b>{n.text}</b></span>)}
        </div>

        <div className="desk-words">
          <div className="hero">
            <h1>We turn scattered work into one system</h1>
            <p>Custom software, AI automation and CRM for small and mid-size companies, built and supported by one team.</p>
            <p className="actions">
              <Link className="button" to="/contacts">Tell us about your project</Link>
              <Link to="/how-we-work">See how a project runs</Link>
            </p>
          </div>
          <div>
            <h2>What you can expect from us</h2>
            <p>Our services, six clear steps, three promises, and clients who say how it went.</p>
          </div>
          <div>
            <h2>What is slowing you down?</h2>
            <p>Pick the problem that sounds like yours and see how we solve it.</p>
            <p><Link to="/services">See all services</Link></p>
          </div>
        </div>
        <div className="desk-screen"><ServicePicker /></div>
        </div>
      <p className="proof">
        <span>Clients who speak for us</span>
        {testimonials.map((t) => <Link key={t.client} to="/our-work">{t.client.replace(/ (Pvt\. Ltd\.|Technology Services Pvt\. Ltd\.)$/, "")}</Link>)}
      </p>
      </div>
    </section>
  );
}
