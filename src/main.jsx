import { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import content from '../content.json';
import { getSiteContent } from './content.js';
import { Gallery, ProjectImage } from './gallery.jsx';
import { ContactForm } from './contact-form.jsx';
import './styles.css';

const site = getSiteContent(content);
const labels = site.interface;

function Header() {
  const routes = { work: '#work', about: '#about', contact: '#contact' };
  return (
    <>
      <a className="skip" href="#work">{labels.skip}</a>
      <header className="site-header shell">
        <a className="wordmark" href="#top" aria-label={site.name + ', ' + labels.home}>
          <span className="brand-mark" aria-hidden="true" />
          {site.identity.brandFirst ?? site.firstName.toUpperCase()}
          <span className="brand-last">{site.identity.brandLast ?? site.lastName.toUpperCase()}</span>
        </a>
        <nav aria-label={labels.navigation}>
          {site.navigation.map(({ label, section }, index) => (
            <a key={section + index} href={routes[section]}>
              {label}
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}

function FeaturedArtwork({ project, label }) {
  return (
    <figure className="hero-art">
      <div className="art-frame">
        <div className="art-orbit" aria-hidden="true" />
        <span className="float float-cross cross" aria-hidden="true" />
        <span className="float float-diamond" aria-hidden="true" />
        <span className="float float-point" aria-hidden="true" />
        <ProjectImage image={project.image} fetchPriority="high" />
        {['nw', 'ne', 'sw', 'se'].map(corner => (
          <span key={corner} className={'frame-corner corner-' + corner} aria-hidden="true" />
        ))}
      </div>
      <figcaption><span>{label}</span><strong>{project.title}</strong></figcaption>
    </figure>
  );
}

function HomePage() {
  const { hero, about, featured, firstName, lastName } = site;
  const secondLine = hero.nameSecondLine ?? (lastName ? lastName + '.' : '');
  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner shell">
          <div className="hero-copy">
            <p className="eyebrow"><span className="cross" aria-hidden="true" /> {site.identity.role}</p>
            <h1 id="hero-title">
              {hero.nameFirstLine ?? firstName}
              {secondLine && <><br /><span>{secondLine}</span></>}
            </h1>
            <p className="hero-description">{hero.description}</p>
            <a className="primary-action" href="#work">{hero.buttonLabel}</a>
          </div>
          {featured && <FeaturedArtwork project={featured} label={hero.featuredLabel} />}
        </div>
      </section>
      <Gallery projects={site.publicProjects} work={site.work} labels={labels} />
      <section className="about-section" id="about" aria-labelledby="about-title">
        <div className="shell about-inner">
          <div>
            <p className="eyebrow"><span className="cross" aria-hidden="true" /> {about.eyebrow}</p>
            <h2 id="about-title">{about.heading ?? site.name}<span>{about.headingAccent}</span></h2>
          </div>
          <p>{about.description}</p>
        </div>
      </section>
      <ContactSection />
    </main>
  );
}

function ContactSection() {
  const { contact, contactLinks, email } = site;
  return (
    <section className="hero contact-section" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="shell contact-inner">
        <div className="contact-intro">
          <p className="eyebrow"><span className="cross" aria-hidden="true" /> {contact.eyebrow}</p>
          <h2 id="contact-title">{contact.heading}<span>{contact.headingAccent}</span></h2>
          <p className="contact-description">{contact.description}</p>
          {(email || contact.discord || contactLinks.length > 0) ? (
            <ul className="contact-methods">
              {email && (
                <li>
                  <a href={'mailto:' + encodeURIComponent(email).replace('%40', '@')}>
                    <span>{contact.emailLabel}</span>{email}
                  </a>
                </li>
              )}
              {contact.discord && (
                <li><p className="contact-handle"><span>Discord</span>{contact.discord}</p></li>
              )}
              {contactLinks.map(({ label, href }, index) => (
                <li key={href + index}><a href={href}>{label}</a></li>
              ))}
            </ul>
          ) : <p>{contact.emptyMessage}</p>}
        </div>
        {email && (
          <div className="contact-card">
            <span className="frame-corner corner-nw" aria-hidden="true" />
            <span className="frame-corner corner-se" aria-hidden="true" />
            <h3>{contact.detailsHeading}</h3>
            <ContactForm recipient={email} />
          </div>
        )}
      </div>
    </section>
  );
}

function App() {
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView();
  }, []);


  return (
    <>
      <Header />
      <HomePage />
      <footer className="shell site-footer">
        <small>{site.footer.copyright ?? '\u00a9 ' + site.name}</small>
        <a href="#top">{site.footer.backToTop}</a>
      </footer>
    </>
  );
}

const root = document.getElementById('root');
createRoot(root).render(<App />);
