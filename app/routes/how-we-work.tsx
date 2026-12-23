import { pageMeta } from "~/lib/meta";
import { Picture } from "~/link";
import { Process, Promises, Questions, StartProject } from "~/sections";

export const meta = () =>
  pageMeta("How we work", "How a Chandika Innov project runs, from the first conversation to support after launch, and what you can hold us to.", "/how-we-work");

export default function HowWeWork() {
  return (
    <>
      <section className="service-head dark">
        <div className="wrap"><div>
          <h1>How a project runs</h1>
          <p className="lead">In every step you get something you can check, and you decide what happens next. That way nothing surprises you at the end.</p>
        </div></div>
        <Picture of="/how-we-work" src="/images/steps.webp" alt="" fetchPriority="high" />
      </section>
      <section className="wrap band"><h2 className="visually-hidden">The six steps</h2><Process /></section>
      <section className="dark cut"><div className="wrap band"><h2>What you can hold us to</h2><Promises /></div></section>
      <section className="wrap band split">
        <h2>Questions to ask before you start</h2>
        <Questions />
      </section>
      <StartProject />
    </>
  );
}
