import { groups, services, site, values } from "~/content";
import { pageMeta } from "~/lib/meta";
import { Link, Picture } from "~/link";
import { StartProject } from "~/sections";

export const meta = () =>
  pageMeta("About us", "Chandika Innov is a full-stack digital company in Sahibzada Ajit Singh Nagar, Punjab, building software, AI and CRM systems.", "/about-us");

export default function About() {
  return (
    <>
      <section className="service-head dark">
        <div className="wrap">
          <div>
            <h1>One team for the whole job</h1>
            <p className="lead">
              Chandika Innov designs, builds and supports software from Sahibzada Ajit Singh Nagar in Punjab, India. We work
              with small and mid-size companies, at home and abroad.
            </p>
          </div>
        </div>
        <Picture of="/about-us" src="/images/mark.webp" alt="The Chandika Innov eagle emblem as a three-dimensional sign" fetchPriority="high" />
      </section>
      <section className="wrap band split">
        <h2>What we cover</h2>
        <dl className="cover">
          {groups.map((g) => (
            <div key={g.name}>
              <dt>{g.name}</dt>
              <dd>{services.filter((s) => s.group === g.name).map((s) => <Link key={s.slug} to={`/services/${s.slug}`}>{s.name}</Link>)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="tint cut-foot">
        <div className="wrap band">
          <h2>How we treat your project</h2>
          <dl className="offers">
            {values.map((v) => <div key={v.title}><dt>{v.title}</dt><dd>{v.text}</dd></div>)}
          </dl>
        </div>
      </section>
      <section className="wrap band split">
        <h2>Where to find us</h2>
        <div>
          <address>{site.address.map((line) => <span key={line}>{line}</span>)}</address>
          <p><a href={site.map}>See on the map</a></p>
          <p><a href={site.phoneHref}>{site.phone}</a><br /><a href={`mailto:${site.email}`}>{site.email}</a></p>
        </div>
      </section>
      <StartProject details={false} />
    </>
  );
}
