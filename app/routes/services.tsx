import { pageMeta } from "~/lib/meta";
import { ProblemList, StartProject } from "~/sections";

export const meta = () =>
  pageMeta("Services", "Custom software, AI automation, websites, ERP and CRM modernization, cloud, cybersecurity and data services from Chandika Innov.", "/services");

export default function Services() {
  return (
    <>
      <section className="page-head dark">
        <div className="wrap">
          <h1>All services, one team</h1>
          <p className="lead">Choose the problem closest to yours. If the answer turns out to need more than one service, the same team brings in the rest.</p>
        </div>
      </section>
      <section className="wrap band"><h2 className="visually-hidden">Services by problem</h2><ProblemList /></section>
      <StartProject />
    </>
  );
}
