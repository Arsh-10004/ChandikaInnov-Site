import { data, redirect, type ShouldRevalidateFunctionArgs } from "react-router";
import type { Route } from "./+types/service";
import { services } from "~/content";
import { pageMeta } from "~/lib/meta";
import { Link, Picture } from "~/link";
import { OfferPicker } from "~/pickers";
import { Promises, StartProject } from "~/sections";

// Service addresses linked from the old site.
const moved: Record<string, string> = {
  "erp-crm-mordernization": "erp-crm-modernization",
  "salesforce-crm-solutions": "salesforce-crm-customizations",
};

export function loader({ params }: Route.LoaderArgs) {
  if (moved[params.slug]) throw redirect(`/services/${moved[params.slug]}`, 301);
  const service = services.find((s) => s.slug === params.slug);
  if (!service) throw data(null, { status: 404 });
  return service;
}

// The browser already has every service, so moving between them needs no request.
export const clientLoader = ({ params, serverLoader }: Route.ClientLoaderArgs) => services.find((s) => s.slug === params.slug) ?? serverLoader();

// Ticking a part only changes the address, not the service.
export const shouldRevalidate = ({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) =>
  currentUrl.pathname !== nextUrl.pathname && defaultShouldRevalidate;

export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData ? pageMeta(loaderData.name, loaderData.summary, `/services/${loaderData.slug}`) : [];

export default function ServicePage({ loaderData: service }: Route.ComponentProps) {
  const related = services.filter((s) => s.group === service.group && s.slug !== service.slug);
  return (
    <div key={service.slug}>
      <section className="service-head dark">
        <div className="wrap">
          <div>
            <h1>{service.name}</h1>
            <p className="lead">{service.intro}</p>
            <p className="actions"><Link className="button" to={`/contacts?service=${service.slug}`}>Tell us about your project</Link></p>
          </div>
        </div>
        <Picture of={`/services/${service.slug}`} src={service.photo} alt="" fetchPriority="high" />
      </section>

      <section className="wrap band split">
        <h2>You may recognize this</h2>
        <ul className="signs">{service.signs.map((sign) => <li key={sign}>{sign}</li>)}</ul>
      </section>

      <section className="tint">
        <div className="wrap band example">
          <div>
            <h2>What we do</h2>
            <p className="lead">Tick the parts you need and we start the conversation there.</p>
            {service.tools && <p>We work with {service.tools.slice(0, -1).join(", ")} and {service.tools.at(-1)}.</p>}
          </div>
          <OfferPicker service={service} />
        </div>
      </section>

      <section className="dark cut"><div className="wrap band"><h2>Before you hand us anything</h2><Promises /></div></section>

      <section className="wrap band">
        <h2>Often combined with</h2>
        <ul className="related">
          {related.map((s) => (
            <li key={s.slug}>
              <Link to={`/services/${s.slug}`}>
                <Picture of={`/services/${s.slug}`} src={s.photo.replace(".webp", "-small.webp")} alt="" loading="lazy" width="640" height="400" />
                <strong>{s.name}</strong>
                <span>{s.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <StartProject service={service.slug} />
    </div>
  );
}
