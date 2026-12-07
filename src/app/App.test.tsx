import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('portfolio page', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = 'nightfall';
    delete document.documentElement.dataset.themeReady;
  });

  it('renders the hero without portrait markup and keeps the workspace illustration', () => {
    render(<App locale="en" />);

    expect(document.querySelector('img[src*="/assets/portraits/"]')).not.toBeInTheDocument();
    expect(document.querySelector('.hero-portrait, .hero-visual')).not.toBeInTheDocument();
    expect(document.querySelector('.hero-workspace')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View projects' })).toHaveAttribute(
      'href',
      '#projects',
    );

    const themeControls = screen.getByRole('group', { name: 'Choose a visual theme' });
    const nightfall = within(themeControls).getByRole('button', { name: 'Nightfall' });
    const quietStudio = within(themeControls).getByRole('button', { name: 'Quiet Studio' });
    expect(nightfall).toHaveAttribute('aria-pressed', 'true');
    expect(quietStudio).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(quietStudio);
    expect(document.documentElement).toHaveAttribute('data-theme', 'quiet-studio');
    expect(localStorage.getItem('devportfolio.theme.v1')).toBe('quiet-studio');
    expect(quietStudio).toHaveAttribute('aria-pressed', 'true');
  });

  it.each(['en', 'pl'] as const)(
    'renders the approved content and language links for %s',
    (locale) => {
      render(<App locale={locale} />);
      const skipLinkName = locale === 'en' ? 'Skip to main content' : 'Przejdź do treści';

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Junior Software Developer');
      expect(screen.getByRole('link', { name: skipLinkName })).toHaveAttribute(
        'href',
        '#main-content',
      );

      const languageLabel = locale === 'en' ? 'Choose a language' : 'Wybierz język';
      const navigation = screen.getByRole('navigation', { name: languageLabel });
      expect(within(navigation).getByRole('link', { name: 'English' })).toHaveAttribute(
        'href',
        '/en/',
      );
      expect(within(navigation).getByRole('link', { name: 'Polski' })).toHaveAttribute(
        'href',
        '/pl/',
      );
      expect(within(navigation).getAllByRole('link')).toHaveLength(2);
      expect(screen.getAllByRole('button')).toHaveLength(2);
      expect(screen.queryByRole('navigation', { name: 'Main navigation' })).not.toBeInTheDocument();
      expect(document.querySelectorAll('a[href="#"]')).toHaveLength(0);
      expect(screen.getByRole('link', { name: /GitHub profile|Profil GitHub/i })).toHaveAttribute(
        'target',
        '_blank',
      );
      expect(
        screen.getByRole('link', { name: /LinkedIn profile|Profil LinkedIn/i }),
      ).toHaveAttribute('rel', 'noopener noreferrer');
      expect(
        screen.queryByRole('link', { name: /e-mail|email|instagram|discord/i }),
      ).not.toBeInTheDocument();
      expect(screen.getAllByRole('article')).toHaveLength(5);
      expect(
        screen.getByRole('heading', {
          level: 2,
          name: locale === 'en' ? 'After hours' : 'Po godzinach',
        }),
      ).toBeInTheDocument();

      expect(document.querySelector('.hero-workspace')).toHaveAttribute('aria-hidden', 'true');
      expect(document.querySelector('img[src*="/assets/portraits/"]')).not.toBeInTheDocument();
    },
  );
});
