import type { AfterHoursItemId } from '../../locales';
import { THEME_ASSETS } from '../../theme/theme';
import { ThemeArtwork } from './ThemeArtwork';

export function InterestIcon({ kind }: { kind: AfterHoursItemId }) {
  return (
    <ThemeArtwork
      className="interest-illustration"
      nightfallAsset={THEME_ASSETS.nightfall.interests[kind]}
      quietStudioAsset={THEME_ASSETS['quiet-studio'].interests[kind]}
    />
  );
}
