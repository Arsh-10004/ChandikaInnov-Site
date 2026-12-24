import { useState } from "react";
import { useSearchParams } from "react-router";
import { groups, type Service, services } from "./content";
import { icons } from "./icons";
import { Link } from "./link";

/** The services, by the problem a client arrives with, as chips on the processor. */
export function ServicePicker() {
  const [group, setGroup] = useState<(typeof groups)[number]>(groups[0]);
  return (
    <div className="picker" role="group" aria-label="Choose your problem">
      <div className="picker-tabs">
        {groups.map((g) => <button key={g.name} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g.name}</button>)}
      </div>
      {/* All three lists share one space, so the tabs stay where they are. */}
      <div className="picker-lists">
        {groups.map((g) => (
          <ul key={g.name} data-open={g === group || undefined}>
            {services.filter((s) => s.group === g.name).map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[s.slug]} /></svg>
                  <span><span className="problem">{s.problem}</span><strong>{s.name}</strong></span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** What one service covers. Ticked parts travel into the enquiry form, and stay in the address so Back finds them again. */
export function OfferPicker({ service }: { service: Service }) {
  const [params, setParams] = useSearchParams();
  const chosen = params.get("parts")?.split("-") ?? [];
  const picked = service.offers.map((_, i) => i).filter((i) => chosen.includes(String(i)));
  const toggle = (i: number) => {
    const next = service.offers.map((_, n) => n).filter((n) => picked.includes(n) !== (n === i));
    setParams(next.length ? { parts: next.join("-") } : {}, { replace: true, preventScrollReset: true });
  };
  return (
    <div className="screen" role="group" aria-label={`Parts of ${service.name}`}>
      <ul>
        {service.offers.map((o, i) => (
          <li key={o.title}>
            <label>
              <input type="checkbox" checked={picked.includes(i)} onChange={() => toggle(i)} />
              <span><strong>{o.title}</strong><span>{o.text}</span></span>
            </label>
          </li>
        ))}
      </ul>
      <div className="screen-foot">
        <p role="status">{picked.length ? `${picked.length} of ${service.offers.length} chosen` : "Not sure yet? Leave them open."}</p>
        <Link className="button" to={`/contacts?service=${service.slug}${picked.length ? `&parts=${picked.join("-")}` : ""}`}>Ask us about this</Link>
      </div>
    </div>
  );
}
