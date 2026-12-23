import { useEffect, useRef } from "react";
import { data, Form, useNavigation, useSearchParams } from "react-router";
import type { Route } from "./+types/contacts";
import { services, site } from "~/content";
import { overLimit, saveEnquiry } from "~/lib/enquiries.server";
import { type EnquiryErrors, limits, parseEnquiry, timings } from "~/lib/enquiry";
import { pageMeta } from "~/lib/meta";
import { Link } from "~/link";

export const meta = () =>
  pageMeta("Contact us", "Tell Chandika Innov about your project. Send a message, call or email our team in Punjab, India.", "/contacts");

const MAX_BODY = 64 * 1024;

export async function action({ request }: Route.ActionArgs) {
  const size = Number(request.headers.get("content-length") ?? NaN);
  if (!(size <= MAX_BODY)) throw data(null, { status: 413 });

  const form = await request.formData();
  const { values, errors } = parseEnquiry(form);
  // Honeypot: people never see this field, so only bots fill it in. Pretend it worked.
  if (form.get("website")) return { sent: true as const, reference: null };
  if (errors) return data({ sent: false as const, values, errors, problem: null }, { status: 400 });

  const failed = (problem: string, status: number) => data({ sent: false as const, values, errors: {}, problem }, { status });
  if (overLimit()) return failed("We are receiving too many messages right now. Wait a minute, then send it again.", 429);
  try {
    return { sent: true as const, reference: await saveEnquiry(values) };
  } catch (error) {
    console.error("Could not save enquiry", error);
    return failed(`Your message was not saved. Try again, or email ${site.email}.`, 500);
  }
}

export default function Contacts({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const sending = useNavigation().state === "submitting";
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const failed = actionData && !actionData.sent ? actionData : null;
  const errors: EnquiryErrors = failed?.errors ?? {};

  useEffect(() => {
    if (!actionData) return;
    (form.current?.querySelector<HTMLElement>("[aria-invalid=true]") ?? status.current)?.focus();
  }, [actionData]);

  // Parts ticked on a service page start the message.
  const offers = services.find((s) => s.slug === params.get("service"))?.offers ?? [];
  const parts = offers.filter((_, i) => params.get("parts")?.split("-").includes(String(i))).map((o) => o.title);
  const start = { service: params.get("service") ?? "", message: parts.length ? `I need help with: ${parts.join(", ")}.\n\n` : "" };

  const field = (name: "name" | "email" | "company" | "phone" | "service" | "timing" | "message") => ({
    id: name,
    name,
    defaultValue: failed?.values[name] ?? (name === "service" || name === "message" ? start[name] : ""),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof EnquiryErrors) => errors[name] && <p className="error" id={`${name}-error`}>{errors[name]}</p>;

  return (
    <section className="wrap contact">
      <div className="contact-intro">
        <h1>Tell us about your project</h1>
        <p className="lead">A few sentences are enough to start.</p>
      </div>
      <div className="contact-details">
        <h2>What happens next</h2>
        <ol>
          <li>We read your message and reply. Every enquiry gets an answer.</li>
          <li>If you asked for an NDA, we sign it before you share any details.</li>
          <li>We talk through the problem and what a first step could be.</li>
        </ol>
        <h2>Prefer to talk?</h2>
        <dl>
          <div><dt>Call</dt><dd><a href={site.phoneHref}>{site.phone}</a></dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
          <div>
            <dt>Visit</dt>
            <dd>
              {site.address.map((line) => <span key={line}>{line}</span>)}
              <a href={site.map}>See on the map</a>
            </dd>
          </div>
        </dl>
      </div>

      {actionData?.sent ? (
        <div className="panel" ref={status} tabIndex={-1} role="status">
          <h2>Message received</h2>
          <p>Thank you. We reply to every enquiry, at the email address you gave us.</p>
          {actionData.reference && <p>Your reference is <strong>{actionData.reference}</strong>. Quote it if you call or email us.</p>}
          <p><Link to="/services">See our services</Link></p>
        </div>
      ) : (
        <Form method="post" viewTransition className="panel" ref={form} noValidate aria-label="Project enquiry" key={params.toString()}>
          <div ref={status} tabIndex={-1} role="alert">{failed?.problem && <p className="error">{failed.problem}</p>}</div>
          <div>
            <label htmlFor="name">Your name</label>
            <input {...field("name")} required maxLength={limits.name} autoComplete="name" />
            {error("name")}
          </div>
          <div>
            <label htmlFor="email">Work email</label>
            <input {...field("email")} type="email" required maxLength={limits.email} autoComplete="email" />
            {error("email")}
          </div>
          <div>
            <label htmlFor="company">Company (optional)</label>
            <input {...field("company")} maxLength={limits.company} autoComplete="organization" />
            {error("company")}
          </div>
          <div>
            <label htmlFor="phone">Phone (optional)</label>
            <input {...field("phone")} type="tel" maxLength={limits.phone} autoComplete="tel" />
            {error("phone")}
          </div>
          <div>
            <label htmlFor="service">Service (optional)</label>
            <select {...field("service")}>
              <option value="">Not sure yet</option>
              {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
            {error("service")}
          </div>
          <div>
            <label htmlFor="timing">When would you like to start? (optional)</label>
            <select {...field("timing")}>
              <option value="">Not sure yet</option>
              {timings.map((t) => <option key={t}>{t}</option>)}
            </select>
            {error("timing")}
          </div>
          <div>
            <label htmlFor="message">What do you need help with?</label>
            <textarea {...field("message")} required rows={6} maxLength={limits.message} />
            {error("message")}
          </div>
          <label className="check">
            <input type="checkbox" name="nda" defaultChecked={failed?.values.nda} />
            I would like an NDA signed before I share details
          </label>
          <div className="visually-hidden" aria-hidden="true">
            <label htmlFor="website">Leave this empty</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="button" disabled={sending}>{sending ? "Sending message" : "Send message"}</button>
          <p className="note">We use these details only to answer you. Read our <Link to="/privacy">privacy notice</Link>.</p>
        </Form>
      )}
    </section>
  );
}
