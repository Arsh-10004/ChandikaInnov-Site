import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/montserrat/wght.css";
import "./app.css";
import headlineFont from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2?url";
import textFont from "@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2?url";

import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import type { Route } from "./+types/root";
import { services, site } from "./content";
import { Header, pages } from "./header";
import { Link } from "./link";
import { useFocusOnNavigation } from "./motion";

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/og-image.png`,
  email: site.email,
  telephone: site.phone,
  address: site.address.join(", "),
};

// Early, so headlines are never drawn in a substitute typeface first.
export const links = () => [headlineFont, textFont].map((href) => ({ rel: "preload", href, as: "font", type: "font/woff2", crossOrigin: "anonymous" as const }));

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0e2233" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* The pinned desk only exists when scripts run. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <Meta />
        <Links />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <img src="/brand/logo-full-colour.svg" width="1200" height="300" alt="Chandika Innov: Conquer, Harness, Accelerate, Innovate" />
        </div>
        <nav aria-label="All services">
          <h2>Services</h2>
          <ul>
            {services.map((s) => <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.name}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <ul>
            {pages.map((item) => <li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}
            <li><Link to="/contacts">Contact us</Link></li>
            <li><Link to="/privacy">Privacy</Link></li>
          </ul>
        </nav>
        <small>© {new Date().getFullYear()} {site.name}</small>
      </div>
    </footer>
  );
}

export default function App() {
  useFocusOnNavigation();
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <section className="page-head dark error-page"><div className="wrap">
      <title>{missing ? "Page not found | Chandika Innov" : "Something went wrong | Chandika Innov"}</title>
      <h1>{missing ? "This page does not exist" : "This page could not load"}</h1>
      <p className="lead">
        {missing
          ? "The address may be mistyped, or the page has moved."
          : "Reload the page. If it keeps happening, email us and we will look into it."}
      </p>
      {import.meta.env.DEV && error instanceof Error && <pre>{error.stack}</pre>}
      <p className="actions">
        <Link className="button" to="/">Go to the home page</Link>
        <Link to="/services">See our services</Link>
      </p>
    </div></section>
  );
}
