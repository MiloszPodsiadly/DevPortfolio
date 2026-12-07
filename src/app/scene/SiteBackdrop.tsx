import { THEME_ASSETS } from '../../theme/theme';
import { ThemeArtwork } from './ThemeArtwork';

export function SiteBackdrop() {
  return (
    <ThemeArtwork
      className="backdrop-illustration"
      nightfallAsset={THEME_ASSETS.nightfall.scene.backdrop}
      quietStudioAsset={THEME_ASSETS['quiet-studio'].scene.backdrop}
      eager
    />
  );
}
