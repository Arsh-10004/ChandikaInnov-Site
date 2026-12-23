import { site } from "~/content";
import { pageMeta } from "~/lib/meta";

export const meta = () => pageMeta("Privacy", "What Chandika Innov does with the details you send through this website.", "/privacy");

export default function Privacy() {
  return (
    <>
    <section className="page-head dark"><div className="wrap"><h1>Privacy</h1></div></section>
    <article className="wrap band prose">
      <h2>What we collect</h2>
      <p>When you send the contact form we store your name, email address, message and the time you sent it. If you fill them in, we also store your company, phone number, chosen service, preferred start time and whether you asked for an NDA.</p>
      <h2>Why we collect it</h2>
      <p>We use these details to answer your enquiry.</p>
      <h2>Cookies and tracking</h2>
      <p>This website sets no advertising or analytics cookies, and its fonts and images are served from our own server.</p>
      <h2>See or delete your details</h2>
      <p>Email <a href={`mailto:${site.email}`}>{site.email}</a> to ask what we hold about you or to have it deleted.</p>
    </article>
    </>
  );
}
