import { site } from "~/content";
import { pageMeta } from "~/lib/meta";

export const meta = () => pageMeta("Privacy", "What Chandika Innov does with the details you send through this website.", "/privacy");

export default function Privacy() {
  return (
    <>
    <section className="page-head dark"><div className="wrap"><h1>Privacy</h1></div></section>
    <article className="wrap band prose">
      <h2>What we collect</h2>
      <p>This is a preview of our website. Its contact form does not send or store anything you type. If you email or call us, we have the details you give us there.</p>
      <h2>Why we collect it</h2>
      <p>We use these details to answer your enquiry.</p>
      <h2>Cookies and tracking</h2>
      <p>This website sets no advertising or analytics cookies, and its fonts and images come from the same address as its pages. GitHub hosts this preview and may log visits, including IP addresses.</p>
      <h2>See or delete your details</h2>
      <p>Email <a href={`mailto:${site.email}`}>{site.email}</a> to ask what we hold about you or to have it deleted.</p>
    </article>
    </>
  );
}
