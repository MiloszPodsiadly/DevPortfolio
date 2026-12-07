import type { SocialLinkId } from '../content/socials';
import type { AfterHoursItemId } from '../locales';

export const THEME_IDS = ['nightfall', 'quiet-studio'] as const;
export type ThemeId = (typeof THEME_IDS)[number];
export const DEFAULT_THEME: ThemeId = 'nightfall';
export const THEME_STORAGE_KEY = 'devportfolio.theme.v1';

export type ProjectSlug =
  'fraud-detection-platform' | 'stockrescue-ai' | 'toolycity' | 'chess-project' | 'library';

export type ProfileArtworkRole = 'about' | 'technologies';

export interface ThemeAsset {
  src: string;
  width: number;
  height: number;
  srcSet?: string;
  sizes?: string;
}

export interface ThemeAssetRegistry {
  scene: {
    backdrop: ThemeAsset;
    workspace: ThemeAsset;
  };
  projects: Record<ProjectSlug, ThemeAsset>;
  profile: Record<ProfileArtworkRole, ThemeAsset>;
  interests: Record<AfterHoursItemId, ThemeAsset>;
  social: Record<SocialLinkId, ThemeAsset>;
}

export interface ThemeTokens {
  colors: {
    pageBackground: string;
    surface: string;
    elevatedSurface: string;
    primaryText: string;
    mutedText: string;
    accent: string;
    border: string;
    focus: string;
    shadow: string;
  };
  radii: {
    small: string;
    medium: string;
    large: string;
    pill: string;
  };
  spacing: {
    unit: string;
    section: string;
  };
  interaction: {
    transition: string;
    focusWidth: string;
    hoverLift: string;
  };
}

export interface ThemeDefinition {
  id: ThemeId;
  colorScheme: 'dark' | 'light';
  themeColor: string;
  tokens: ThemeTokens;
}

export const THEME_REGISTRY = {
  nightfall: {
    id: 'nightfall',
    colorScheme: 'dark',
    themeColor: '#070D20',
    tokens: {
      colors: {
        pageBackground: '#070D20',
        surface: '#101B3D',
        elevatedSurface: '#17234B',
        primaryText: '#F4F7FF',
        mutedText: '#BECBE8',
        accent: '#4E8CFF',
        border: 'rgba(142, 164, 255, 0.28)',
        focus: '#70B7FF',
        shadow: '0 0.7rem 2rem rgba(0, 0, 0, 0.32)',
      },
      radii: { small: '0.5rem', medium: '0.75rem', large: '1rem', pill: '999px' },
      spacing: { unit: '0.25rem', section: 'clamp(4rem, 8vw, 7rem)' },
      interaction: { transition: '160ms ease', focusWidth: '3px', hoverLift: '3px' },
    },
  },
  'quiet-studio': {
    id: 'quiet-studio',
    colorScheme: 'light',
    themeColor: '#F5F3EF',
    tokens: {
      colors: {
        pageBackground: '#F5F3EF',
        surface: '#FFFFFF',
        elevatedSurface: '#DFE5EB',
        primaryText: '#202831',
        mutedText: '#52606B',
        accent: '#345C82',
        border: 'rgba(52, 92, 130, 0.22)',
        focus: '#345C82',
        shadow: '0 0.75rem 2rem rgba(32, 40, 49, 0.1)',
      },
      radii: { small: '0.5rem', medium: '0.75rem', large: '1rem', pill: '999px' },
      spacing: { unit: '0.25rem', section: 'clamp(4rem, 8vw, 7rem)' },
      interaction: { transition: '160ms ease', focusWidth: '3px', hoverLift: '3px' },
    },
  },
} as const satisfies Record<ThemeId, ThemeDefinition>;

const nightfallAssets = {
  scene: {
    backdrop: { src: '/assets/scene/nightfall-backdrop.webp', width: 1672, height: 941 },
    workspace: {
      src: '/assets/scene/workspace-emerald-768.webp',
      srcSet:
        '/assets/scene/workspace-emerald-768.webp 768w, /assets/scene/workspace-emerald-1536.webp 1536w',
      sizes: '(max-width: 1100px) 1px, min(29vw, 29rem)',
      width: 1536,
      height: 1024,
    },
  },
  projects: {
    'fraud-detection-platform': {
      src: '/assets/projects/fraud-emblem.webp',
      width: 720,
      height: 320,
    },
    'stockrescue-ai': { src: '/assets/projects/stock-emblem.webp', width: 720, height: 320 },
    toolycity: { src: '/assets/projects/toolycity-emblem.webp', width: 720, height: 320 },
    'chess-project': { src: '/assets/projects/chess-emblem.webp', width: 720, height: 320 },
    library: { src: '/assets/projects/library-emblem.webp', width: 720, height: 320 },
  },
  profile: {
    about: { src: '/assets/profile/about-emblem.webp', width: 384, height: 384 },
    technologies: { src: '/assets/profile/technologies-emblem.webp', width: 384, height: 384 },
  },
  interests: {
    games: { src: '/assets/interests/games.webp', width: 384, height: 384 },
    'science-fantasy': {
      src: '/assets/interests/science-fantasy.webp',
      width: 384,
      height: 384,
    },
    technology: { src: '/assets/interests/technology.webp', width: 384, height: 384 },
  },
  social: {
    github: { src: '/assets/social/github-mark-white.svg', width: 98, height: 96 },
    linkedin: { src: '/assets/social/linkedin-in-square.png', width: 540, height: 540 },
  },
} as const satisfies ThemeAssetRegistry;

const quietStudioAssets = {
  scene: {
    backdrop: {
      src: '/assets/themes/quiet-studio/scene/studio-background-v2.webp',
      width: 1672,
      height: 941,
    },
    workspace: {
      src: '/assets/themes/quiet-studio/scene/developer-workspace-1536-v4.webp',
      srcSet:
        '/assets/themes/quiet-studio/scene/developer-workspace-768-v4.webp 768w, /assets/themes/quiet-studio/scene/developer-workspace-1536-v4.webp 1536w',
      sizes: '(max-width: 920px) min(100vw, 700px), 48vw',
      width: 1536,
      height: 1024,
    },
  },
  projects: {
    'fraud-detection-platform': {
      src: '/assets/themes/quiet-studio/projects/fraud-detection-platform.webp',
      width: 640,
      height: 640,
    },
    'stockrescue-ai': {
      src: '/assets/themes/quiet-studio/projects/stockrescue-ai.webp',
      width: 640,
      height: 640,
    },
    toolycity: {
      src: '/assets/themes/quiet-studio/projects/toolycity.webp',
      width: 640,
      height: 640,
    },
    'chess-project': {
      src: '/assets/themes/quiet-studio/projects/chess-project.webp',
      width: 640,
      height: 640,
    },
    library: { src: '/assets/themes/quiet-studio/projects/library.webp', width: 640, height: 640 },
  },
  profile: {
    about: { src: '/assets/themes/quiet-studio/profile/about.webp', width: 640, height: 640 },
    technologies: {
      src: '/assets/themes/quiet-studio/profile/technologies.webp',
      width: 640,
      height: 640,
    },
  },
  interests: {
    games: { src: '/assets/themes/quiet-studio/interests/games.webp', width: 640, height: 640 },
    'science-fantasy': {
      src: '/assets/themes/quiet-studio/interests/science-fantasy.webp',
      width: 640,
      height: 640,
    },
    technology: {
      src: '/assets/themes/quiet-studio/interests/technology.webp',
      width: 640,
      height: 640,
    },
  },
  social: {
    github: { src: '/assets/social/github-mark-black.svg', width: 98, height: 96 },
    linkedin: { src: '/assets/social/linkedin-in-square.png', width: 540, height: 540 },
  },
} as const satisfies ThemeAssetRegistry;

export const THEME_ASSETS = {
  nightfall: nightfallAssets,
  'quiet-studio': quietStudioAssets,
} as const satisfies Record<ThemeId, ThemeAssetRegistry>;

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.some((themeId) => themeId === value);
}

export function resolveTheme(value: unknown): ThemeId {
  return isThemeId(value) ? value : DEFAULT_THEME;
}
