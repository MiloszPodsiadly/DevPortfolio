import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app/App';
import { isLocale, localeFromPath, type Locale } from './locales';
import { DEFAULT_THEME, isThemeId } from './theme/theme';
import { restoreStoredThemePreference } from './theme/theme-store';
import './styles/globals.css';
import './styles/theme-tokens.css';
import './styles/nightfall.css';
import './styles/quiet-studio.css';
import './styles/portfolio-canvas.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('The page is missing its React root element.');
}

const prerenderedLocale = container.dataset.locale;
const locale: Locale = isLocale(prerenderedLocale)
  ? prerenderedLocale
  : localeFromPath(window.location.pathname);
if (!isThemeId(document.documentElement.dataset.theme)) {
  document.documentElement.dataset.theme = DEFAULT_THEME;
}
restoreStoredThemePreference();
document.documentElement.lang = locale;
const app = <App locale={locale} />;

if (container.hasChildNodes()) {
  hydrateRoot(container, app, {
    onRecoverableError(error) {
      console.error('React hydration error:', error);
    },
  });
} else {
  createRoot(container).render(app);
}
