import Work from "./Work";
import Experience from "./Experience";
import { profile, skills, certs } from "./data";

export default function Home() {
  return (
    <>
      <header className="nav">
        <a href="#top" className="logo">Billy Prasasti</a>
        <nav>
          <a href="#work">Portfolio</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#contact" className="nav-cta">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-text">
            <h1>
              I keep infrastructure steady, and build the software that runs on it.
            </h1>
            <p className="lead">
              Eleven years across IT support, networks, security and full stack web development.
              Senior IT Infrastructure at Cartrack Indonesia, and the engineer behind Peopleku, a
              multi-tenant HRIS SaaS. Based in Jakarta.
            </p>
            <div className="cta">
              <a className="btn" href="#work">View portfolio</a>
              <a className="text-link" href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
            <dl className="facts">
              <div><dt>11+</dt><dd>years in IT</dd></div>
              <div><dt>8</dt><dd>companies</dd></div>
              <div><dt>2</dt><dd>disciplines: infra &amp; dev</dd></div>
            </dl>
          </div>
          <figure className="portrait">
            <img src={profile.photo} alt="Portrait of Billy Prasasti" width="858" height="1400" />
          </figure>
        </section>

        <section id="work" className="section">
          <div className="section-head">
            <p className="eyebrow">01 — Portfolio</p>
            <h2>Projects across infrastructure and software</h2>
          </div>
          <Work />
        </section>

        <section id="experience" className="section">
          <div className="section-head">
            <p className="eyebrow">02 — Experience</p>
            <h2>Where I have worked</h2>
          </div>
          <Experience />
        </section>

        <section id="skills" className="section">
          <div className="section-head">
            <p className="eyebrow">03 — Skills</p>
            <h2>From the server rack to the browser</h2>
          </div>
          <div className="skills">
            {skills.map(([t, d]) => (
              <div key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>

          <div className="creds">
            <div>
              <p className="eyebrow">Education</p>
              <p className="cred-title">Bachelor of Information Technology (S.Kom)</p>
              <p className="muted">Pamulang University · 2011 — 2017</p>
              <p className="eyebrow sp">Languages</p>
              <p className="muted">Indonesian (native) · English (professional working)</p>
            </div>
            <div>
              <p className="eyebrow">Certifications &amp; training</p>
              <ul className="cert-list">
                {certs.map(([c, by]) => (
                  <li key={c}><span>{c}</span><span className="muted">{by}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <p className="eyebrow">04 — Contact</p>
          <h2>Need someone who can run IT and build software?</h2>
          <p className="muted">I usually reply within a day. Tell me what your team needs.</p>
          <ul className="contact-list">
            <li><span>Email</span><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><span>WhatsApp</span><a href={profile.whatsapp}>{profile.whatsappLabel}</a></li>
            <li><span>LinkedIn</span><a href={profile.linkedin}>in/billy-prasasti</a></li>
          </ul>
        </section>
      </main>

      <footer className="foot">
        <span>© {new Date().getFullYear()} Billy Prasasti</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  );
}
