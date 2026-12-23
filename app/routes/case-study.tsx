import { data } from "react-router";
import type { Route } from "./+types/case-study";
import { projects } from "~/content";
import { pageMeta } from "~/lib/meta";
import { StartProject } from "~/sections";

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) throw data(null, { status: 404 });
  return project;
}

export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData ? pageMeta(loaderData.title, loaderData.situation, `/our-work/${loaderData.slug}`) : [];

export default function CaseStudy({ loaderData: p }: Route.ComponentProps) {
  return (
    <>
      <section className="page-head dark"><div className="wrap"><h1>{p.title}</h1></div></section>
      <section className="wrap band split">
        <dl className="cover">
          <div><dt>Client</dt><dd>{p.client ?? "Name withheld at the client’s request"}</dd></div>
          <div><dt>Industry</dt><dd>{p.industry}</dd></div>
          <div><dt>Services</dt><dd>{p.services.join(", ")}</dd></div>
          <div><dt>Built with</dt><dd>{p.stack.join(", ")}</dd></div>
        </dl>
        <div className="prose">
          <h2>The result</h2><p>{p.result}</p>
          <h2>The situation</h2><p>{p.situation}</p>
          <h2>What we did</h2><ul>{p.work.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      </section>
      {p.image && <img className="wrap" src={p.image.src} alt={p.image.alt} loading="lazy" />}
      <StartProject />
    </>
  );
}
