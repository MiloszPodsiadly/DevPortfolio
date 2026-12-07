import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { projects } from '../content/projects';
import type { Project } from '../content/profile';
import { ProjectCard } from './ProjectCard';

const project = projects.find(({ slug }) => slug === 'fraud-detection-platform')!;

function renderCard(target: Project = project) {
  return render(
    <ProjectCard
      project={target}
      locale="en"
      repositoryLabel="Source code"
      technologyListLabel="Project technologies"
    />,
  );
}

describe('ProjectCard', () => {
  it.each(projects)('renders the new description and complete stack for $slug', (target) => {
    renderCard(target);

    expect(
      screen.getByRole('heading', { level: 3, name: target.content.en.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(target.content.en.summary)).toBeInTheDocument();
    const stack = screen.getByRole('list', {
      name: `${target.content.en.name}: Project technologies`,
    });
    expect(
      within(stack)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(target.technologies);
    for (const item of within(stack).getAllByRole('listitem')) {
      const icon = item.querySelector('.technology-icon');
      expect(icon).not.toBeNull();
      expect(icon?.getAttribute('src')).toMatch(/^\/assets\/technologies\/.+\.svg$/);
    }
    expect(document.querySelector('.project-card-illustration')).toHaveStyle({
      '--art-nightfall': `url("${target.asset}")`,
      '--art-quiet-studio': `url("/assets/themes/quiet-studio/projects/${target.slug}.webp")`,
    });
  });

  it('renders the repository action with safe external-link attributes', () => {
    renderCard();

    const source = screen.getByRole('link', { name: 'Source code — Fraud Detection Platform' });
    expect(source).toHaveAttribute('href', project.repositoryUrl);
    expect(source).toHaveAttribute('target', '_blank');
    expect(source).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('uses Polish copy when the Polish page is rendered', () => {
    render(
      <ProjectCard
        project={project}
        locale="pl"
        repositoryLabel="Kod źródłowy"
        technologyListLabel="Technologie projektu"
      />,
    );

    expect(screen.getByText(project.content.pl.summary)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Kod źródłowy — Fraud Detection Platform' }),
    ).toBeInTheDocument();
  });

  it('omits ToolyCity development metadata and foundation branch links in both locales', () => {
    const toolycity = projects.find(({ slug }) => slug === 'toolycity') as Project;

    for (const locale of ['en', 'pl'] as const) {
      const { unmount } = render(
        <ProjectCard
          project={toolycity}
          locale={locale}
          repositoryLabel={locale === 'en' ? 'Source code' : 'Kod źródłowy'}
          technologyListLabel={locale === 'en' ? 'Project technologies' : 'Technologie projektu'}
        />,
      );

      expect(screen.queryByText('In development')).not.toBeInTheDocument();
      expect(screen.queryByText('W trakcie rozwoju')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: /foundation branch|publiczna gałąź/i }),
      ).not.toBeInTheDocument();
      unmount();
    }
  });

  it('renders an icon beside every listed technology', () => {
    for (const target of projects) {
      const { unmount } = renderCard(target);
      const stack = screen.getByRole('list', {
        name: `${target.content.en.name}: Project technologies`,
      });
      for (const item of within(stack).getAllByRole('listitem')) {
        expect(item.querySelector('.technology-icon')).not.toBeNull();
      }
      unmount();
    }
  });
});
