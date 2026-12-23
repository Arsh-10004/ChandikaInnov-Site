import { projects, workLabel } from "~/content";
import { pageMeta } from "~/lib/meta";
import { Link } from "~/link";
import { StartProject, Testimonials } from "~/sections";

export const meta = () =>
  pageMeta(workLabel, "What clients say about working with Chandika Innov on software, SaaS and modernization projects.", "/our-work");

export default function OurWork() {
  return (
    <>
      <section className="page-head dark">
        <div className="wrap">
          <h1>{projects.length > 0 ? "Our work" : "What clients say about us"}</h1>
          <p className="lead">Four companies on what we built for them and what it was like to work with us, in their own words.</p>
        </div>
      </section>
      {projects.length > 0 && (
        <section className="wrap band">
          <h2>Projects</h2>
          <ul className="related">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link to={`/our-work/${p.slug}`}>
                  {p.image && <img src={p.image.src} alt="" loading="lazy" width="640" height="400" />}
                  <strong>{p.title}</strong>
                  <span>{p.client ?? "Client name withheld"}, {p.industry}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="wrap band"><h2 className="visually-hidden">Client feedback</h2><Testimonials /></section>
      <StartProject />
    </>
  );
}
