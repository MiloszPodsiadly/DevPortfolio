import { describe, expect, it } from 'vitest';
import { projects } from './projects';
import { validateFeaturedProjectOrder, validateProject, validateProjectManifest } from './profile';
import type { Project } from './profile';

const fraudPlatform = projects.find(({ slug }) => slug === 'fraud-detection-platform') as Project;

describe('project manifest', () => {
  it('contains five stable, bilingual projects in the approved order', () => {
    expect(projects.map(({ slug }) => slug)).toEqual([
      'fraud-detection-platform',
      'stockrescue-ai',
      'toolycity',
      'chess-project',
      'library',
    ]);
    expect(validateProjectManifest(projects)).toEqual([]);
    expect(validateFeaturedProjectOrder(projects)).toEqual([]);
    expect(JSON.stringify(projects)).not.toMatch(/hop\s*on/i);
    for (const project of projects) {
      expect(Object.keys(project.content).sort()).toEqual(['en', 'pl']);
    }
  });

  it('describes ToolyCity and lists its current client and map technologies', () => {
    const toolycity = projects.find(({ slug }) => slug === 'toolycity') as Project;
    expect(toolycity.repositoryUrl).toBe('https://github.com/MiloszPodsiadly/ToolyCity');
    expect(toolycity.implementationUrl).toBeUndefined();
    expect(toolycity.content.en.status).toBeUndefined();
    expect(toolycity.content.pl.status).toBeUndefined();
    expect(toolycity.content.en.summary).toContain('designed to integrate public transport data');
    expect(toolycity.content.pl.summary).toContain('projektowana z myślą o integracji danych');
    expect(toolycity.technologies).toEqual([
      'Scala',
      'Cats Effect',
      'TypeScript',
      'React',
      'MapLibre GL JS',
      'PostgreSQL',
      'PostGIS',
      'Apache Kafka',
      'Redis',
      'Flyway',
      'sbt',
      'Docker Compose',
      'Testcontainers',
    ]);
    expect(projects.map(({ repositoryUrl }) => repositoryUrl)).toEqual([
      'https://github.com/MiloszPodsiadly/fraud-detection-platform',
      'https://github.com/MiloszPodsiadly/StockRescue',
      'https://github.com/MiloszPodsiadly/ToolyCity',
      'https://github.com/MiloszPodsiadly/chess-project',
      'https://github.com/MiloszPodsiadly/Library',
    ]);
  });

  it('accepts the full stack and rejects blank or duplicate technology entries', () => {
    expect(fraudPlatform.technologies).toHaveLength(14);
    expect(validateProject(fraudPlatform)).toEqual([]);
    expect(validateProject({ ...fraudPlatform, technologies: ['Java', '', 'React'] })).toContain(
      'Project technologies must contain at least three non-empty values.',
    );
    expect(
      validateProject({ ...fraudPlatform, technologies: ['Java', 'Java', 'React'] }),
    ).toContain('Project technologies must be unique.');
  });

  it('separates manifest schema validation from the featured count and order contract', () => {
    expect(validateProjectManifest([fraudPlatform, fraudPlatform, ...projects.slice(2)])).toContain(
      'Project slugs must be unique.',
    );
    expect(validateProjectManifest([...projects].reverse())).toEqual([]);
    expect(validateFeaturedProjectOrder([...projects].reverse())[0]).toContain(
      'Featured project order must be',
    );
    expect(validateProjectManifest(projects.slice(0, 4))).toEqual([]);
    expect(validateFeaturedProjectOrder(projects.slice(0, 4))).toContain(
      'Featured projects must contain exactly 5 projects.',
    );
  });

  it('rejects incomplete translations and invalid repository URLs', () => {
    const incomplete = {
      ...fraudPlatform,
      content: {
        en: { ...fraudPlatform.content.en, summary: ' ' },
        pl: fraudPlatform.content.pl,
      },
    } as Project;
    expect(validateProject(incomplete)).toContain(
      'Missing project summary for en: fraud-detection-platform',
    );

    expect(
      validateProject({ ...fraudPlatform, repositoryUrl: 'javascript:alert(1)' } as Project),
    ).toContain('Project repository URL is invalid.');
    expect(validateProject({ ...fraudPlatform, repositoryUrl: '' } as Project)).toContain(
      'Project repository URL is invalid.',
    );

    const toolycity = projects.find(({ slug }) => slug === 'toolycity') as Project;
    expect(
      validateProject({
        ...toolycity,
        content: {
          en: {
            ...toolycity.content.en,
            status: 'In development',
            implementationLinkLabel: 'Branch',
          },
          pl: {
            ...toolycity.content.pl,
            status: 'W trakcie rozwoju',
            implementationLinkLabel: 'Gałąź',
          },
        },
        implementationUrl: 'https://github.com/MiloszPodsiadly/ToolyCity/pulls/1',
      }),
    ).toContain('Project implementation URL must point to a public repository branch: toolycity');
    expect(
      validateProject({
        ...toolycity,
        content: {
          ...toolycity.content,
          pl: { ...toolycity.content.pl, implementationLinkLabel: '' },
        },
      }),
    ).toContain('Project status and implementation link must be localized for pl: toolycity');
  });
});
