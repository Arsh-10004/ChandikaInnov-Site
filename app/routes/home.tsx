import { Desk } from "~/desk/desk";
import { pageMeta } from "~/lib/meta";
import { Link } from "~/link";
import { Process, Promises, StartProject, Testimonials } from "~/sections";

export const meta = () =>
  pageMeta(
    "Chandika Innov | Custom software, AI automation and CRM",
    "Chandika Innov turns scattered work into one system: custom software, AI automation, CRM and ERP modernization for small and mid-size companies.",
    "/",
  );

export default function Home() {
  return (
    <>
      <Desk />
      <section className="tint cut-foot">
        <div className="wrap band">
          <h2>In our clients’ words</h2>
          <Testimonials short />
          <p className="more"><Link to="/our-work">Read what each client wrote in full</Link></p>
        </div>
      </section>
      <section className="wrap band">
        <div className="split">
          <h2>How a project runs</h2>
          <p className="lead">Six steps. In each one you get something you can check, and you decide what happens next. <Link to="/how-we-work">See what you get at each step</Link></p>
        </div>
        <Process short />
      </section>
      <section className="tint">
        <div className="wrap band">
          <h2>Before you hand us anything</h2>
          <Promises />
        </div>
      </section>
      <StartProject />
    </>
  );
}
