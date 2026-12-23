import { groups, measured, promises, questions, services, site, testimonials, workflow } from "~/content";
import { Link, Picture } from "~/link";

/** Services listed by the problem a client arrives with. */
export function ProblemList() {
  return (
    <div className="problems">
      {groups.map((group) => (
        <section key={group.name} aria-labelledby={`group-${group.name}`}>
          <div>
            <h3 id={`group-${group.name}`}>{group.name}</h3>
            <p>{group.text}</p>
          </div>
          <ul>
            {services.filter((s) => s.group === group.name).map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`}>
                  <Picture of={`/services/${s.slug}`} src={s.photo.replace(".webp", "-small.webp")} alt="" loading="lazy" width="320" height="200" />
                  <span className="problem">{s.problem}</span>
                  <span className="answer"><strong>{s.name}</strong>{s.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Marks the one measured result, wherever the client's sentence contains it. */
function Highlighted({ text }: { text: string }) {
  const [before, after] = text.split(measured);
  return after === undefined ? text : <>{before}<mark>{measured}</mark>{after}</>;
}

/** On the home page each quote is cut to one sentence of the client's own; the feedback page has them in full. */
export function Testimonials({ short }: { short?: boolean }) {
  const [mad, vsfb, guruz, mind] = testimonials;
  return (
    <div className={short ? "quotes" : "quotes quotes-full"}>
      {[vsfb, mad, guruz, mind].map((t, i) => (
        <figure key={t.client}>
          <h3>{t.label}</h3>
          <blockquote><p>{short && i > 0 ? t.excerpt : <Highlighted text={t.quote} />}</p></blockquote>
          <figcaption>{t.client}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The home page names the steps; "How we work" adds what the client gets and decides. */
export function Process({ short }: { short?: boolean }) {
  return (
    <ol className="process">
      {workflow.map((step) => (
        <li key={step.title}>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          {!short && (
            <dl>
              <div><dt>You get</dt><dd>{step.get}</dd></div>
              <div><dt>You decide</dt><dd>{step.decide}</dd></div>
            </dl>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Promises() {
  return (
    <ul className="promises">
      {promises.map((p) => (
        <li key={p.title}>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Questions() {
  return (
    <div className="questions">
      {questions.map(({ q, a }) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export function StartProject({ service, details = true }: { service?: string; details?: boolean }) {
  return (
    <section className="start">
      <div className="wrap">
        <div>
          <h2>Tell us what is slowing you down</h2>
          <p className="lead">Describe it in your own words. You don't need a specification, and every enquiry gets a reply.</p>
          <p className="actions">
            <Link className="button" to={service ? `/contacts?service=${service}` : "/contacts"}>Tell us about your project</Link>
          </p>
        </div>
        {details && (
          <dl>
            <div><dt>Call</dt><dd><a href={site.phoneHref}>{site.phone}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt>Visit</dt><dd>{site.address.map((line) => <span key={line}>{line}</span>)}</dd></div>
          </dl>
        )}
      </div>
    </section>
  );
}
