import { type MouseEvent, useEffect, useSyncExternalStore } from 'react';
import { projects } from '../content/projects';
import { socialLinks } from '../content/socials';
import { technologies } from '../content/skills';
import { getPageContent, routeForLocale, type Locale } from '../locales';
import { THEME_ASSETS } from '../theme/theme';
import {
  getServerThemeSnapshot,
  getThemeSnapshot,
  setActiveTheme,
  subscribeToTheme,
} from '../theme/theme-store';
import { ProjectCard } from './ProjectCard';
import { HeroWorkspaceArt } from './scene/HeroWorkspaceArt';
import { InterestIcon } from './scene/InterestIcon';
import { SiteBackdrop } from './scene/SiteBackdrop';
import { ThemeArtwork } from './scene/ThemeArtwork';
import { TechnologyIcon } from './scene/TechnologyIcon';

interface AppProps {
  locale: Locale;
}

export function App({ locale }: AppProps) {
  const content = getPageContent(locale);
  const activeTheme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme === activeTheme) root.dataset.themeReady = 'true';
  }, [activeTheme]);

  function handleLocaleSwitch(event: MouseEvent<HTMLAnchorElement>, targetLocale: Locale) {
    const currentHash = window.location.hash;
    if (currentHash) event.currentTarget.href = `${routeForLocale(targetLocale)}${currentHash}`;
  }

  return (
    <div className="portfolio-stage">
      <a className="skip-link" href="#main-content">
        {content.skipLink}
      </a>
      <header className="site-header">
        <div className="header-controls">
          <div className="theme-switcher" role="group" aria-label={content.themeNavigation}>
            <button
              type="button"
              aria-pressed={activeTheme === 'nightfall'}
              onClick={() => setActiveTheme('nightfall')}
            >
              {content.nightfallLabel}
            </button>
            <button
              type="button"
              aria-pressed={activeTheme === 'quiet-studio'}
              onClick={() => setActiveTheme('quiet-studio')}
            >
              {content.quietStudioLabel}
            </button>
          </div>
          <nav className="language-nav" aria-label={content.languageNavigation}>
            <a
              href={routeForLocale('pl')}
              lang="pl"
              aria-current={locale === 'pl' ? 'page' : undefined}
              onClick={(event) => handleLocaleSwitch(event, 'pl')}
            >
              {content.polishLabel}
            </a>
            <a
              href={routeForLocale('en')}
              lang="en"
              aria-current={locale === 'en' ? 'page' : undefined}
              onClick={(event) => handleLocaleSwitch(event, 'en')}
            >
              {content.englishLabel}
            </a>
          </nav>
        </div>
      </header>
      <div className="portfolio-shell">
        <div className="site-backdrop" aria-hidden="true">
          <SiteBackdrop />
        </div>
        <main id="main-content" className="portfolio-main" tabIndex={-1}>
          <section className="hero-section content-container" aria-labelledby="hero-heading">
            <div className="hero-workspace" aria-hidden="true">
              <HeroWorkspaceArt />
            </div>
            <div className="hero-copy">
              <p className="eyebrow">{content.eyebrow}</p>
              <h1 id="hero-heading">
                <span className="hero-name">{content.name}</span>{' '}
                <span className="hero-role">{content.role}</span>
              </h1>
              <div className="hero-intro-row">
                <p className="intro-copy">{content.introduction}</p>
                <div className="hero-actions">
                  <a className="button button-primary" href="#projects">
                    {content.projectsCta}
                  </a>
                </div>
              </div>
            </div>
          </section>

          <div className="feature-row content-container">
            <section
              className="section project-section"
              id="projects"
              tabIndex={-1}
              aria-labelledby="projects-heading"
            >
              <div className="section-heading">
                <p className="eyebrow">{content.projectsEyebrow}</p>
                <h2 id="projects-heading">{content.projectsTitle}</h2>
                <p>{content.projectsDescription}</p>
                <span className="project-scroll-hint">
                  {content.projectsScrollHint}
                  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                    <path d="m5 7 5 5 5-5" />
                  </svg>
                </span>
              </div>
              <div className="project-grid">
                {projects.map((project) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    locale={locale}
                    repositoryLabel={content.repositoryLinkLabel}
                    technologyListLabel={content.projectTechnologiesLabel}
                  />
                ))}
              </div>
            </section>

            <section
              className="overview-panel"
              id="about"
              tabIndex={-1}
              aria-labelledby="about-heading"
            >
              <div className="overview-panel-heading">
                <span
                  className="overview-panel-icon overview-panel-icon-profile"
                  aria-hidden="true"
                >
                  <ThemeArtwork
                    className="profile-illustration"
                    nightfallAsset={THEME_ASSETS.nightfall.profile.about}
                    quietStudioAsset={THEME_ASSETS['quiet-studio'].profile.about}
                  />
                </span>
                <div>
                  <p className="eyebrow">{content.aboutEyebrow}</p>
                  <h2 id="about-heading">{content.aboutTitle}</h2>
                </div>
              </div>
              <p>{content.aboutDescription}</p>
            </section>

            <section
              className="overview-panel"
              id="technologies"
              tabIndex={-1}
              aria-labelledby="technologies-heading"
            >
              <div className="overview-panel-heading">
                <span
                  className="overview-panel-icon overview-panel-icon-technology"
                  aria-hidden="true"
                >
                  <ThemeArtwork
                    className="profile-illustration"
                    nightfallAsset={THEME_ASSETS.nightfall.profile.technologies}
                    quietStudioAsset={THEME_ASSETS['quiet-studio'].profile.technologies}
                  />
                </span>
                <div>
                  <p className="eyebrow">{content.technologiesEyebrow}</p>
                  <h2 id="technologies-heading">{content.technologiesTitle}</h2>
                </div>
              </div>
              <p>{content.technologiesDescription}</p>
              <ul className="technology-showcase" aria-label={content.technologiesTitle}>
                {technologies.map((technology) => (
                  <li key={technology}>
                    <TechnologyIcon name={technology} />
                    <span>{technology}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section
            className="section after-hours-section"
            id="after-hours"
            aria-labelledby="after-hours-heading"
          >
            <div className="content-container">
              <div className="section-heading">
                <p className="eyebrow">{content.afterHoursEyebrow}</p>
                <h2 id="after-hours-heading">{content.afterHoursTitle}</h2>
                <p>{content.afterHoursDescription}</p>
              </div>
              <ul className="interest-grid">
                {content.afterHoursItems.map((item) => (
                  <li className={`interest-card interest-card-${item.id}`} key={item.id}>
                    <span className="interest-mark" aria-hidden="true">
                      <InterestIcon kind={item.id} />
                    </span>
                    <div className="interest-copy">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            className="section social-section"
            id="social"
            tabIndex={-1}
            aria-labelledby="social-heading"
          >
            <div className="content-container">
              <div className="section-heading">
                <p className="eyebrow">{content.socialEyebrow}</p>
                <h2 id="social-heading">{content.socialTitle}</h2>
                <p>{content.socialDescription}</p>
              </div>
              <ul className="social-links">
                {socialLinks.map((link) => {
                  const label = content.socialLinkLabels[link.id];
                  return (
                    <li className={`social-link social-link-${link.id}`} key={link.id}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${label} — ${content.name}`}
                      >
                        <span
                          className={`social-brand-icon social-brand-icon-${link.id}`}
                          aria-hidden="true"
                        >
                          <ThemeArtwork
                            className="social-brand-mark"
                            nightfallAsset={THEME_ASSETS.nightfall.social[link.id]}
                            quietStudioAsset={THEME_ASSETS['quiet-studio'].social[link.id]}
                          />
                        </span>
                        <span className="social-link-label">{label}</span>
                        <span className="social-link-arrow" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" focusable="false">
                            <path d="M6 18 18 6M6 6h12v12" />
                          </svg>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
